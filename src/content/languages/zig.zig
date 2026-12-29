// CRC-32, as in ZIP and PNG files
const std = @import("std");

// The table is computed at compile time.
const table = blk: {
    @setEvalBranchQuota(9000);
    var entries: [256]u32 = undefined;
    for (&entries, 0..) |*entry, n| {
        entry.* = n;
        for (0..8) |_|
            entry.* = (entry.* >> 1) ^ (0xEDB88320 * (entry.* & 1));
    }
    break :blk entries;
};

fn crc32(bytes: []const u8) u32 {
    var crc: u32 = 0xFFFFFFFF;
    for (bytes) |byte|
        crc = (crc >> 8) ^ table[(crc ^ byte) & 0xFF];
    return ~crc;
}

pub fn main(init: std.process.Init) !void {
    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    const out = &stdout.interface;

    const texts = [_][]const u8{
        "123456789", // The standard's check value is CBF43926.
        "123456780",
        "Meet at 9:00",
        "Meet at 9:30",
    };
    for (texts) |text|
        try out.print("{X:0>8}  {s}\n", .{ crc32(text), text });
}
