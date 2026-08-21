# Illustrative, auditable pairwise random-effects analysis.
# Production use requires an approved analysis_spec.json and protocol-specific tests.
suppressPackageStartupMessages({
  library(jsonlite)
  library(metafor)
})

args <- commandArgs(trailingOnly = TRUE)
if (length(args) != 3) stop("Usage: Rscript meta_analysis.R analysis_spec.json data.csv result.json")
spec_path <- args[[1]]
data_path <- args[[2]]
out_path <- args[[3]]

spec <- fromJSON(spec_path, simplifyVector = TRUE)
dat <- read.csv(data_path, stringsAsFactors = FALSE, check.names = FALSE)

required <- c("study_id", "yi", "vi")
missing <- setdiff(required, names(dat))
if (length(missing)) stop(paste("Missing columns:", paste(missing, collapse = ", ")))
if (any(!is.finite(dat$yi)) || any(!is.finite(dat$vi)) || any(dat$vi <= 0)) {
  stop("yi must be finite and vi must be finite and positive")
}
if (anyDuplicated(dat$study_id) && !isTRUE(spec$dependency_handled)) {
  stop("Multiple effects per study require an approved dependency strategy")
}
if (!identical(spec$model, "random")) stop("This example supports only random-effects models")

fit <- rma.uni(
  yi = yi,
  vi = vi,
  data = dat,
  method = ifelse(is.null(spec$tau2_estimator), "REML", spec$tau2_estimator),
  test = ifelse(isTRUE(spec$hartung_knapp), "knha", "z"),
  slab = study_id
)

pred <- predict(fit)
result <- list(
  schema_version = "1.0.0",
  k = fit$k,
  estimate = unname(fit$b[1]),
  se = fit$se,
  ci_lb = fit$ci.lb,
  ci_ub = fit$ci.ub,
  tau2 = fit$tau2,
  I2 = fit$I2,
  Q = fit$QE,
  Q_p = fit$QEp,
  prediction_interval = list(lb = pred$pi.lb, ub = pred$pi.ub),
  measure = spec$measure,
  transformed = FALSE,
  session_info = capture.output(sessionInfo())
)

write_json(result, out_path, auto_unbox = TRUE, pretty = TRUE, digits = NA)

