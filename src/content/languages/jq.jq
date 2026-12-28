# The data is part of the filter here.
[
  { name: "Ada Lovelace", born: 1815, field: "computing" },
  { name: "Emmy Noether", born: 1882, field: "mathematics" },
  { name: "Grace Hopper", born: 1906, field: "computing" }
]
| group_by(.field)
| map({ (.[0].field): map(.name) })
| add
