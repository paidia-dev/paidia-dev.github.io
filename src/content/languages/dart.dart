Stream<int> countdown(int from) async* {
  for (var n = from; n > 0; n--) {
    await Future.delayed(const Duration(milliseconds: 100));
    yield n;
  }
}

Future<void> main() async {
  await for (final n in countdown(3)) {
    print('$n…');
  }
  print('Go');
}
