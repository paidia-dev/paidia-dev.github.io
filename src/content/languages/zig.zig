const std = @import("std");

// The compiler fills this table; the program only reads it.
const squares = init: {
    var table: [8]u32 = undefined;
    for (&table, 1..) |*item, n| item.* = n * n;
    break :init table;
};

pub fn main(init: std.process.Init) !void {
    var out = std.Io.File.stdout().writer(init.io, &.{});
    try out.interface.print("{any}\n", .{squares});
}
