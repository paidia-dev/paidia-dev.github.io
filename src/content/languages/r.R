# Childbed fever in a Vienna clinic
# Data: I. Semmelweis, The Etiology of Childbed Fever, 1861
births <- c(336, 293, 311, 253, 305, 266, 252, 216, 271, 254, 297, 298,
  311, 312, 305, 312, 294, 268, 250, 264, 262, 278, 246, 273,
  283, 291, 276, 305, 313, 264, 269, 261, 312, 299, 310, 373)
deaths <- c(45, 53, 48, 48, 41, 27, 33, 39, 39, 38, 32, 16, 10, 6, 11,
  57, 36, 6, 3, 5, 12, 11, 11, 8, 10, 2, 0, 2, 3, 3, 1, 0, 3, 7, 9, 5)
month <- seq(as.Date("1846-01-01"), by = "month", length.out = 36)
start <- as.Date("1847-05-15")

washed <- month > start
rate <- 100 * tapply(deaths, washed, sum) / tapply(births, washed, sum)
colours <- c("firebrick", "seagreen")

par(mar = c(3, 3, 4, 1), las = 1, cex = 1.1, bg = "ivory")
plot(month, 100 * deaths / births, type = "h", lwd = 9, lend = 1,
     col = colours[1 + washed], bty = "n", ylim = c(0, 20),
     xlab = "", ylab = "")
title("Maternal deaths per 100 births", adj = 0)
abline(v = start, lty = 3)
text(start + 20, 18, "Handwashing\nintroduced", adj = 0)
text(month[c(1, 24)], c(21, 7), sprintf("mean %.1f", rate),
     col = colours, font = 2, adj = 0, xpd = TRUE)
