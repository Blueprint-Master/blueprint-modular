"""The PyPI job must publish from a directory that holds only distributions.

The publisher action creates ``.github/`` in the workspace, then reads every
entry of ``packages-dir`` as a file. Publishing from the workspace root made
v0.1.55 fail with IsADirectoryError before anything was uploaded.
"""

from pathlib import Path
import re
import unittest


ROOT = Path(__file__).resolve().parents[2]


class PyPIDistDirectoryTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        workflow = (ROOT / ".github/workflows/workflow.yml").read_text(encoding="utf-8")
        cls.job = workflow.split("\n  pypi-publish:\n", 1)[1]
        cls.download, cls.publish = cls.job.split("- name: Publish to PyPI", 1)

    def test_publisher_never_reads_the_workspace_root(self):
        directory = re.search(r"(?m)^\s+packages-dir:\s*(\S+)\s*$", self.publish)
        self.assertIsNotNone(directory)
        self.assertNotIn(directory.group(1).rstrip("/"), {"", "."})

    def test_artifact_is_downloaded_where_the_publisher_reads_it(self):
        target = re.search(r"(?m)^\s+path:\s*(\S+)\s*$", self.download)
        source = re.search(r"(?m)^\s+packages-dir:\s*(\S+)\s*$", self.publish)
        self.assertIsNotNone(target)
        self.assertEqual(target.group(1), source.group(1))


if __name__ == "__main__":
    unittest.main()
