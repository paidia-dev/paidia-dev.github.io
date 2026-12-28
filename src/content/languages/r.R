# How far does a car go before it stops?
model <- lm(dist ~ speed, data = cars)

plot(cars, pch = 19, col = "steelblue",
     xlab = "Speed (mph)", ylab = "Distance (ft)")
abline(model, col = "tomato", lwd = 3)
