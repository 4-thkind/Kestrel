"""Phone links must answer before the launcher offers their QR code."""
import io
import sys
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
import run


class TunnelTests(unittest.TestCase):
    def start(self, healthy=True, exited=False, output=None):
        proc = Mock()
        proc.stdout = io.StringIO(output if output is not None else
                                  "https://phone-test.trycloudflare.com\n")
        proc.poll.return_value = 1 if exited else None
        self.addCleanup(patch.stopall)
        patch.object(run.shutil, "which", return_value="cloudflared").start()
        spawn = patch.object(run.subprocess, "Popen", return_value=proc).start()
        ready = patch.object(run, "wait_http", return_value=healthy).start()
        log = patch.object(run, "say").start()
        result = run.start_tunnel(8787, [])
        return result, proc, spawn, ready, log

    def test_link_is_checked_and_uses_http2(self):
        result, proc, spawn, ready, _ = self.start()
        self.assertEqual(result, "https://phone-test.trycloudflare.com")
        command = spawn.call_args.args[0]
        self.assertIn("--protocol", command)
        self.assertEqual(command[command.index("--protocol") + 1], "http2")
        ready.assert_called_once_with(result + "/v1/status", 90)
        proc.terminate.assert_not_called()

    def test_unreachable_link_is_rejected_and_process_stopped(self):
        result, proc, _, _, _ = self.start(healthy=False)
        self.assertIsNone(result)
        proc.terminate.assert_called_once()

    def test_exited_tunnel_is_rejected_even_if_url_was_printed(self):
        result, _, _, _, _ = self.start(exited=True)
        self.assertIsNone(result)

    def test_startup_error_is_visible(self):
        result, _, _, _, log = self.start(exited=True, output="ERR connection refused\n")
        self.assertIsNone(result)
        self.assertTrue(any("connection refused" in call.args[0] for call in log.call_args_list))


if __name__ == "__main__":
    unittest.main()
