#[test_only]
module mulyono_adventure::mulyono_tests;
// uncomment this line to import the module
// use mulyono_adventure::mulyono_coin;

const ENotImplemented: u64 = 0;

#[test]
fun test_coin() {
    // pass
}

#[test, expected_failure(abort_code = ::mulyono_adventure::mulyono_tests::ENotImplemented)]

fun test_coin_fail() {
    abort ENotImplemented
}