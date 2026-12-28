/*
 * testlib.h - Testlib Compatibility Header for Judge System
 * A small subset of testlib for this judge's checkers and validators.
 *
 * Reads are strict: a missing or malformed token in the contestant's output ends
 * with a presentation error, and one in the input or answer file with _fail.
 */
#ifndef _TESTLIB_H_
#define _TESTLIB_H_

#include <algorithm>
#include <cerrno>
#include <climits>
#include <cmath>
#include <cstdarg>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <iostream>
#include <map>
#include <set>
#include <sstream>
#include <string>
#include <vector>

enum TResult {
    _ok = 0,
    _wa = 1,
    _pe = 2,
    _fail = 3,
    _dirt = 4,
    _points = 5,
    _unexpected_eof = 8
};

struct InStream {
    std::ifstream file;
    std::string name;

    void init(const std::string& filename, const std::string& streamName) {
        name = streamName;
        file.open(filename);
        if (!file) bad("cannot be opened");
    }

    // The contestant is to blame only for the "output" stream.
    [[noreturn]] void bad(const std::string& message) {
        bool contestant = name == "output";
        std::cerr << (contestant ? "PE: " : "FAIL: ") << name << ": " << message << "\n";
        exit(contestant ? _pe : _fail);
    }

    std::string readToken() {
        std::string s;
        if (!(file >> s)) bad("unexpected end of file");
        return s;
    }
    std::string readWord() { return readToken(); }

    std::string readString() {
        std::string s;
        if (!std::getline(file, s)) bad("unexpected end of file");
        if (!s.empty() && s.back() == '\r') s.pop_back();
        return s;
    }
    std::string readLine() { return readString(); }

    long long readLong() {
        std::string s = readToken();
        char* end = nullptr;
        errno = 0;
        long long v = std::strtoll(s.c_str(), &end, 10);
        if (*end || errno == ERANGE) bad("expected an integer, found '" + s.substr(0, 40) + "'");
        return v;
    }

    long long readLong(long long min_val, long long max_val, const std::string& var_name = "") {
        long long v = readLong();
        if (v < min_val || v > max_val)
            bad("value " + var_name + " = " + std::to_string(v) + " is out of bounds [" +
                std::to_string(min_val) + ", " + std::to_string(max_val) + "]");
        return v;
    }

    int readInt() { return (int)readLong(INT_MIN, INT_MAX); }
    int readInt(int min_val, int max_val, const std::string& var_name = "") {
        return (int)readLong(min_val, max_val, var_name);
    }

    double readDouble() {
        std::string s = readToken();
        char* end = nullptr;
        double v = std::strtod(s.c_str(), &end);
        if (*end || !std::isfinite(v)) bad("expected a number, found '" + s.substr(0, 40) + "'");
        return v;
    }

    double readDouble(double min_val, double max_val, const std::string& var_name = "") {
        double v = readDouble();
        if (v < min_val || v > max_val) bad("value " + var_name + " = " + std::to_string(v) + " is out of bounds");
        return v;
    }

    bool eof() { return file.peek() == EOF; }

    // Skips whitespace only; the next token stays available.
    bool seekEof() {
        file >> std::ws;
        return eof();
    }

    void readSpace() {}
    void readEoln() {}
    void readEof() {}
};

static InStream inf, ouf, ans;

[[noreturn]] inline void quit(TResult res, const std::string& message) {
    if (res == _ok && ouf.file.is_open() && !ouf.seekEof()) ouf.bad("extra tokens after the answer");
    if (res == _ok) {
        std::cout << "OK: " << message << "\n";
        exit(0);
    }
    if (res == _dirt || res == _unexpected_eof) res = _pe;
    std::cerr << (res == _wa ? "WA: " : res == _pe ? "PE: " : "FAIL: ") << message << "\n";
    exit(res == _wa || res == _pe ? res : _fail);
}

[[noreturn]] inline void quitf(TResult res, const char* format, ...) {
    va_list args;
    va_start(args, format);
    char buffer[1024];
    vsnprintf(buffer, sizeof(buffer), format, args);
    va_end(args);
    quit(res, buffer);
}

// True when `result` is within absolute or relative error `eps` of `expected`.
inline bool doubleCompare(double expected, double result, double eps) {
    if (expected == result) return true;
    double diff = std::fabs(expected - result);
    return diff <= eps || diff <= eps * std::fabs(expected);
}

inline void registerTestlibCmd(int argc, char* argv[]) {
    if (argc < 4) quit(_fail, "usage: checker <input> <output> <answer>");
    inf.init(argv[1], "input");
    ouf.init(argv[2], "output");
    ans.init(argv[3], "answer");
}

inline void registerValidation(int argc, char* argv[]) {
    if (argc >= 2) {
        inf.init(argv[1], "input");
    }
}

#endif // _TESTLIB_H_
