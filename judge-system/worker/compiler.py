"""
Worker-level Compiler wrapper for Judge System.
Manages isolated workspace and artifact generation for each submission.
"""

import hashlib
import os
import re
import shutil
import tempfile
from checker.custom import CheckerError
from judging.compile import Compiler, CompileResult

CHECKER_FILES = ('checker.cpp', 'checker.py', 'custom.cpp')
TESTLIB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'checker', 'testlib.h')

class WorkerCompiler:
    def __init__(self, base_executables_dir: str):
        self.base_dir = os.path.abspath(base_executables_dir)
        os.makedirs(self.base_dir, exist_ok=True)
        self.compiler = Compiler()

    def compile_job(self, job_id: str, language: str, source_code: str) -> CompileResult:
        """
        Compiles the submission inside an isolated directory storage/executables/{job_id}.
        """
        if not re.fullmatch(r'[A-Za-z0-9_-]{1,64}', str(job_id)):
            return CompileResult(False, None, '', 'Invalid job ID')
        job_dir = os.path.join(self.base_dir, f"job_{job_id}")
        os.makedirs(job_dir, exist_ok=True)
        return self.compiler.compile(
            language=language,
            source_code=source_code,
            build_dir=job_dir
        )

    def compile_checker(self, problem_dir: str) -> str:
        """Build the problem's own checker once per source version and return its path."""
        folder = os.path.join(problem_dir, 'checkers')
        paths = [os.path.join(folder, name) for name in CHECKER_FILES if os.path.exists(os.path.join(folder, name))]
        if not paths:
            raise CheckerError('Problem has no checker file')
        path = max(paths, key=os.path.getmtime)  # same choice as problem_package.get_checker
        with open(path, encoding='utf-8', errors='replace') as handle:
            source = handle.read()
        with open(TESTLIB, encoding='utf-8') as handle:
            testlib = handle.read()

        is_python = path.endswith('.py')
        digest = hashlib.sha256((testlib + '\0' + source).encode('utf-8')).hexdigest()
        cache = os.path.join(self.base_dir, 'checkers')
        os.makedirs(cache, exist_ok=True)
        target = os.path.join(cache, digest + ('.py' if is_python else '.exe'))
        if os.path.exists(target):
            return target

        with tempfile.TemporaryDirectory(prefix='checker_') as build_dir:
            shutil.copyfile(TESTLIB, os.path.join(build_dir, 'testlib.h'))
            # Static: a cached binary must not depend on which C++ runtime is first in PATH.
            result = self.compiler.compile('python' if is_python else 'cpp', source, build_dir,
                                           time_limit_sec=30.0, extra_args=('-static',))
            if not result.success:
                raise CheckerError((result.compiler_output or result.error_message).replace(build_dir, '')[:4000])
            # Copy, so the cached file belongs to the worker and not to the sandbox user that compiled it.
            handle, partial = tempfile.mkstemp(dir=cache)
            os.close(handle)
            shutil.copyfile(result.binary_path, partial)
            os.chmod(partial, 0o755)
        try:
            os.replace(partial, target)
        except PermissionError:  # Windows: another worker finished first and is running it
            os.remove(partial)
            if not os.path.exists(target):
                raise
        return target
