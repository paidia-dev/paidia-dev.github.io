// Does not compile: the match has
// no arm for Docked.
enum Phase {
    Countdown { seconds: u32 },
    Cruise { days: u32 },
    Docked { port: String },
    Landing { metres: u32 },
}
use Phase::*;

fn describe(phase: Phase) -> String {
    match phase {
        Countdown { seconds } => format!("T minus {seconds}"),
        Cruise { days } => format!("{days} days to arrival"),
        Landing { metres } if metres < 100 => "Final approach".into(),
        Landing { metres } => format!("Altitude {metres} m"),
    }
}

fn main() {
    let flight = [
        Countdown { seconds: 10 },
        Cruise { days: 2 },
        Docked { port: "forward".into() },
        Landing { metres: 5400 },
    ];
    for phase in flight {
        println!("{}", describe(phase));
    }
}
