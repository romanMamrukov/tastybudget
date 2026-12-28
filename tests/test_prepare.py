from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from server import prepare_csp as setup


class PreparationTests(unittest.TestCase):
    def test_address_scope(self):
        for address in ("127.0.0.1", "192.168.10.1", "100.64.0.1", "203.0.113.42",
                        "224.1.1.1", "::1", "1.1.1.1\nextra"):
            with self.assertRaises(ValueError):
                setup.public_ipv4(address)
        self.assertEqual(setup.public_ipv4("1.1.1.1\n"), "1.1.1.1")

    @patch.object(setup, "key_line")
    @patch.object(setup, "observed_ip", return_value="1.1.1.1")
    @patch.object(setup.os, "getuid", return_value=1000)
    @patch.object(setup.os, "umask")
    @patch.object(setup.shutil, "which", return_value="/usr/bin/test")
    @patch("builtins.print")
    def test_no_generation_before_match(self, *mocks):
        with patch.object(setup.sys,"argv",["prepare"]):
            setup.main()
        with patch.object(setup.sys,"argv",["prepare","--confirmed-ip","8.8.8.8"]):
            with self.assertRaises(ValueError):
                setup.main()
        mocks[-1].assert_not_called()

    def test_never_overwrite_an_incomplete_or_different_pair(self):
        with TemporaryDirectory() as directory, patch.object(setup.subprocess, "run") as generate:
            key=Path(directory)/"tastybudget_csp"
            key.touch(mode=0o600)
            with self.assertRaises(ValueError):
                setup.key_line(key)
            pub=key.with_suffix(".pub")
            pub.write_text("ecdsa-sha2-nistp521 EXAMPLE hidden-comment")
            with patch.object(setup.subprocess, "check_output",return_value="ecdsa-sha2-nistp521 OTHER"):
                with self.assertRaises(ValueError):
                    setup.key_line(key)
            with patch.object(setup.subprocess, "check_output",return_value="ecdsa-sha2-nistp521 EXAMPLE"):
                self.assertEqual(setup.key_line(key),"ecdsa-sha2-nistp521 EXAMPLE tastybudget-csp")
            generate.assert_not_called()
