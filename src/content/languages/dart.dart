// A barometer as a stream
import 'dart:math';

/// Hourly readings of the air pressure, in hPa.
Stream<double> barometer() async* {
  for (final hPa in [12, 11.6, 10.8, 9.1, 6.5, 3.3, 1.5, 0.8, 0.7]) {
    await Future.delayed(const Duration(milliseconds: 80));
    yield 1000.0 + hPa;
  }
}

/// The change in three hours, in the terms of the UK shipping forecast.
String tendency(double change) => switch (change) {
  < -6 => 'falling very rapidly',
  < -3.5 => 'falling quickly',
  < -1.5 => 'falling',
  < 0 => 'falling slowly',
  0 => 'steady',
  _ => 'rising',
};

Future<void> main() async {
  final readings = <double>[];
  await for (final hPa in barometer()) {
    readings.add(hPa);
    final change = hPa - readings[max(0, readings.length - 4)];
    final indent = ' ' * (hPa.floor() - 1000);
    print('$hPa $indent● ${tendency(change)}');
  }
}
