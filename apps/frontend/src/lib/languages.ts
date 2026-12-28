export const LANGUAGES: Record<string, { label: string; short: string; monaco: string }> = {
  CPP17: { label: 'C++17 (GNU G++ 11.2 / 16.1)', short: 'C++17 (GNU G++)', monaco: 'cpp' },
  CPP20: { label: 'C++20 (GNU G++ 11.2)', short: 'C++20 (GNU G++)', monaco: 'cpp' },
  C11: { label: 'C11 (GNU GCC)', short: 'C11 (GNU GCC)', monaco: 'c' },
  PY3: { label: 'Python 3 (CPython 3.12)', short: 'Python 3 (CPython)', monaco: 'python' },
  PYPY3: { label: 'PyPy 3', short: 'PyPy 3', monaco: 'python' },
  JAVA17: { label: 'Java 17 (OpenJDK)', short: 'Java 17 (OpenJDK)', monaco: 'java' },
  RUST: { label: 'Rust 2021', short: 'Rust 2021', monaco: 'rust' },
  GO: { label: 'Go 1.22', short: 'Go 1.22', monaco: 'go' },
  PAS: { label: 'Free Pascal (FPC)', short: 'Free Pascal (FPC)', monaco: 'pascal' },
};

export const LANGUAGE_BY_EXTENSION: Record<string, string> = {
  cpp: 'CPP17', cc: 'CPP17', cxx: 'CPP17', c: 'C11', py: 'PY3', java: 'JAVA17', rs: 'RUST', go: 'GO', pas: 'PAS',
};

export const TEMPLATES: Record<string, string> = {
  CPP17: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // TODO: Viết thuật toán giải bài tập tại đây
    long long a, b;
    if (cin >> a >> b) {
        cout << a + b << "\\n";
    }

    return 0;
}`,
  CPP20: `#include <iostream>
#include <vector>
#include <ranges>
#include <algorithm>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // C++20 Solution
    long long a, b;
    if (cin >> a >> b) {
        cout << a + b << "\\n";
    }

    return 0;
}`,
  C11: `#include <stdio.h>

int main() {
    long long a, b;
    if (scanf("%lld %lld", &a, &b) == 2) {
        printf("%lld\\n", a + b);
    }
    return 0;
}`,
  PY3: `import sys

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    a = int(input_data[0])
    b = int(input_data[1])
    print(a + b)

if __name__ == '__main__':
    solve()`,
  JAVA17: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLong()) {
            long a = sc.nextLong();
            long b = sc.nextLong();
            System.out.println(a + b);
        }
        sc.close();
    }
}`,
  RUST: `use std::io::{self, Read};

fn main() {
    let mut buffer = String::new();
    io::stdin().read_to_string(&mut buffer).unwrap();
    let mut words = buffer.split_whitespace();
    
    if let (Some(a_str), Some(b_str)) = (words.next(), words.next()) {
        let a: i64 = a_str.parse().unwrap();
        let b: i64 = b_str.parse().unwrap();
        println!("{}", a + b);
    }
}`,
  GO: `package main

import (
    "fmt"
)

func main() {
    var a, b int64
    if _, err := fmt.Scan(&a, &b); err == nil {
        fmt.Println(a + b)
    }
}`,
  PAS: `program Solution;
var
    a, b: Int64;
begin
    if not SeekEof then
    begin
        ReadLn(a, b);
        WriteLn(a + b);
    end;
end.`,
  PYPY3: `a, b = map(int, input().split())
print(a + b)`,
};
