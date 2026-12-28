"""
Custom / Special Judge Runner for Judge System.
Supports testlib-compatible checkers or custom Python checker scripts.
"""

import os
import subprocess
import tempfile
from typing import Tuple

from sandbox.process import IsolatedRunnerHelper, RUNTIME_ENV

# Not the contestant uid (65534): the checker directory holds the answer file.
CHECKER_UID = 65533


class CheckerError(Exception):
    """The checker itself failed, so the output can be judged neither right nor wrong."""


class CustomChecker:
    @staticmethod
    def run_custom(
        checker_path: str,
        input_data: str,
        user_output: str,
        expected_output: str,
        time_limit_sec: float = 5.0
    ) -> Tuple[bool, str]:
        """
        Executes a custom checker.
        Supports both testlib binary and .py custom checker scripts.
        Command line convention: checker <input_file> <output_file> <answer_file>
        Raises CheckerError when the checker crashes, times out or reports _fail.
        """
        if not os.path.exists(checker_path):
            raise CheckerError("Checker file not found")

        with tempfile.TemporaryDirectory() as tmp_dir:
            inp_file = os.path.join(tmp_dir, "input.txt")
            out_file = os.path.join(tmp_dir, "user.out")
            ans_file = os.path.join(tmp_dir, "answer.ans")

            with open(inp_file, "w", encoding="utf-8", newline="") as f:
                f.write(input_data)
            with open(out_file, "w", encoding="utf-8", newline="") as f:
                f.write(user_output)
            with open(ans_file, "w", encoding="utf-8", newline="") as f:
                f.write(expected_output)

            preexec = None
            if os.name != "nt" and IsolatedRunnerHelper:
                if os.getuid() == 0:
                    for path in (tmp_dir, inp_file, out_file, ans_file):
                        os.chown(path, CHECKER_UID, CHECKER_UID)
                preexec = IsolatedRunnerHelper.get_preexec_fn(
                    time_limit_sec=time_limit_sec, memory_limit_mb=512,
                    target_uid=CHECKER_UID, target_gid=CHECKER_UID)

            # Determine command
            if checker_path.endswith(".py"):
                cmd = ["python", checker_path, inp_file, out_file, ans_file]
            else:
                cmd = [checker_path, inp_file, out_file, ans_file]

            try:
                proc = subprocess.run(
                    cmd,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                    timeout=time_limit_sec,
                    cwd=tmp_dir,
                    env={key: os.environ[key] for key in RUNTIME_ENV if key in os.environ},
                    preexec_fn=preexec
                )

                # Testlib exit codes:
                # 0 = _ok
                # 1 = _wa
                # 2 = _pe
                # 3 = _fail
                msg = (proc.stderr.strip() or proc.stdout.strip())[:1000]
                if proc.returncode == 0:
                    return True, msg or "Custom checker: OK"
                elif proc.returncode == 1:
                    return False, f"Custom checker: WA - {msg}"
                elif proc.returncode == 2:
                    return False, f"Custom checker: PE - {msg}"
                raise CheckerError(f"Custom checker failure (exit {proc.returncode}): {msg}")

            except subprocess.TimeoutExpired:
                raise CheckerError("Custom checker timed out")
            except OSError as e:
                raise CheckerError(f"Custom checker execution error: {e}")
