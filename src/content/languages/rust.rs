use std::collections::HashMap;

fn main() {
    let mut counts = HashMap::new();
    for word in "the cat and the dog".split(' ') {
        *counts.entry(word).or_insert(0) += 1;
    }
    // The editor marks this line: a count is not a text.
    let the: String = counts["the"];
    println!("{the}");
}
