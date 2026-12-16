"""Two local modules. Only the screen wake API is simulated. No OS or remote notifications."""
from playwright.sync_api import expect


WAKE_FIXTURE = """
(() => {
  const calls = window.wakeCalls = {requests: 0, releases: 0};
  Object.defineProperty(navigator, 'wakeLock', {configurable: true, value: {
    async request(kind) {
      if (kind !== 'screen') throw new TypeError(kind);
      if (++calls.requests === 1) throw new DOMException('fixture', 'NotAllowedError');
      const lock = new EventTarget();
      lock.released = false;
      lock.release = async () => {
        if (lock.released) return;
        ++calls.releases;
        lock.released = true;
        lock.dispatchEvent(new Event('release'));
      };
      return lock;
    }
  }});
})();
"""


def wake_lock(page):
    def click(name):
        page.get_by_role('button', name=name, exact=True).click()

    off = page.get_by_text('Écran non maintenu', exact=True)
    expect(off).to_be_visible()
    assert page.evaluate('wakeCalls.requests') == 0
    click('5 min')
    alert = page.get_by_role('alert').filter(has_text='Impossible de maintenir')
    expect(alert).to_be_visible()
    expect(off).to_be_visible()
    click('5 min')
    expect(page.get_by_text('Écran allumé — reste')).to_be_visible()
    expect(alert).to_have_count(0)
    click('Indéfini')
    expect(page.get_by_text('Écran allumé (indéfini)', exact=True)).to_be_visible()
    click('Éteint')
    expect(off).to_be_visible()
    assert page.evaluate('wakeCalls') == {'requests': 3, 'releases': 2}


def notifications(page):
    def saved():
        return page.evaluate("""() => JSON.parse(localStorage.getItem('notification_history') || '[]')
            .filter(n => n.pageName === 'Simulateur Notification')
            .map(n => [n.type, n.level, n.message])""")

    assert not saved()
    expected = []
    for label, kind, level in [('Info', 'info', 3), ('Succès', 'success', 2),
                               ('Avertissement', 'warning', 2), ('Erreur', 'error', 1)]:
        button = page.get_by_role('button', name=label, exact=True)
        button.click()
        message = f'Notification de test ({label.lower()}) depuis le simulateur bpm.notification.'
        expect(page.locator('.bpm-toast-message').filter(has_text=message)).to_be_visible()
        expected.insert(0, [kind, level, message])
        button.click()
        assert saved() == expected
        page.locator('.bpm-toast').filter(has_text=message).get_by_role('button').click()
    page.reload(wait_until='networkidle')
    expect(page.get_by_role('button', name='Info', exact=True)).to_be_visible()
    assert saved() == expected


def verify_local_modules(browser, origin):
    for width in (390, 1440):
        with browser.new_context(locale='fr-FR', viewport={'width': width, 'height': 850}) as context:
            page = context.new_page()
            page.set_default_timeout(10000)
            page.add_init_script(WAKE_FIXTURE)
            for path, check in [('keep-screen-on', wake_lock), ('notification/simulateur', notifications)]:
                page.goto(f'{origin}/modules/{path}', wait_until='networkidle')
                check(page)
                print('Local module passed', path.split('/')[0], width, 'fr', flush=True)
