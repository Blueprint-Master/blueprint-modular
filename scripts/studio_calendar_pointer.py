"""Drive Chromium's native popup with an X11 pointer during the CI recipe."""

import ctypes as C

from PIL import ImageGrab


class X11Pointer:
    def __init__(self):
        self.x11 = C.CDLL("libX11.so.6")
        self.xtst = C.CDLL("libXtst.so.6")
        self.x11.XOpenDisplay.argtypes = [C.c_char_p]
        self.x11.XOpenDisplay.restype = C.c_void_p
        self.x11.XCloseDisplay.argtypes = [C.c_void_p]
        self.x11.XSync.argtypes = [C.c_void_p, C.c_int]
        self.xtst.XTestFakeMotionEvent.argtypes = [C.c_void_p, C.c_int, C.c_int, C.c_int, C.c_ulong]
        self.xtst.XTestFakeButtonEvent.argtypes = [C.c_void_p, C.c_uint, C.c_int, C.c_ulong]

    def __enter__(self):
        self.display = self.x11.XOpenDisplay(None)
        if not self.display:
            raise RuntimeError("Run the native pointer recipe under Xvfb")
        return self

    def __exit__(self, *_):
        self.x11.XCloseDisplay(self.display)

    def _press(self, x, y, button):
        assert self.xtst.XTestFakeMotionEvent(self.display, -1, x, y, 0)
        assert self.xtst.XTestFakeButtonEvent(self.display, button, 1, 0)
        assert self.xtst.XTestFakeButtonEvent(self.display, button, 0, 0)
        self.x11.XSync(self.display, 0)

    def click(self, x, y):
        self._press(x, y, 1)

    def scroll(self, x, y, down):
        self._press(x, y, 5 if down else 4)


def capture_popup(rect, path):
    x, y, width, height = (rect[k] for k in ("x", "y", "width", "height"))
    assert min(x, y) >= 0 and min(width, height) > 0, rect
    ImageGrab.grab(bbox=(x, y, x + width, y + height), xdisplay=None).save(path)
