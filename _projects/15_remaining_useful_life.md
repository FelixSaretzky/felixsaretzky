---
layout: page
title: RULix
description: A synthetically pretrained foundation model for remaining useful life prediction without fine-tuning.
period: 2026
importance: 2
img: assets/img/projects/rulix_card_poster.jpg
video: assets/video/projects/rulix_card.mp4
category: AI for maintenance
---

<div class="row justify-content-sm-center">
  <div class="col-sm-4 mt-3 mt-md-0 text-center">
    <video src="{{ '/assets/video/projects/rulix_cauldron.mp4' | relative_url }}" poster="{{ '/assets/img/projects/rulix_cauldron_poster.jpg' | relative_url }}" class="img-fluid" style="max-width: 200px;" autoplay loop muted playsinline aria-label="A cauldron over a small fire. Health-index curves rise from it and fall to their failure points."></video>
  </div>
</div>
<div class="caption">
  Like Obelix, RULix fell into the cauldron as a baby: pretrained once on synthetic run-to-failure data, it never needs fine-tuning.
</div>

**Joint work with Andreas Pauly (TU Dortmund, equal contribution), University of Luxembourg**

**Problem.** Knowing when a machine will fail lets maintenance be planned instead of improvised. Data-driven forecasts of the remaining useful life need run-to-failure histories, but production machines rarely provide them: preventive maintenance stops degradation before failure, and fleets are small.

**Approach.** RULix is a 13M-parameter prognostic foundation model pretrained only on synthetic run-to-failure data. A synthetic prior lets a latent health index degrade as a stochastic differential equation and generates sensor signals through structural causal graphs unrolled over time. A causal xLSTM encoder embeds sliding sensor windows to estimate the current health state and the drift and diffusion of the degradation process, and first-passage simulation yields the median remaining useful life and an 80% interval. A few run-to-failure units calibrate the model to a new system without fine-tuning.

**Results.** Evaluated without fine-tuning on nine real run-to-failure benchmarks across four domains (C-MAPSS turbofans, PRONOSTIA and XJTU-SY bearings, NB14 and FCLB19 batteries, and PHME20 filters), RULix outperforms trained baselines when only two to four run-to-failure units are available.

**Paper.** Saretzky, F., Pauly, A., Engel, T., & Rehof, J. (2026). RULix: A Synthetically Pretrained Foundation Model for Remaining Useful Life Prediction. Preprint, under review at the 60th CIRP Conference on Manufacturing Systems (CIRP CMS 2027). [arxiv.org/abs/2611.36076](https://arxiv.org/abs/2611.36076){:target="\_blank"}

**Code.** [github.com/FelixSaretzky/RULix](https://github.com/FelixSaretzky/RULix){:target="\_blank"}

**Weights.** [huggingface.co/FSaretzky/rulix](https://huggingface.co/FSaretzky/rulix){:target="\_blank"}

**Tools.** PyTorch, xLSTM, stochastic differential equations, structural causal models, synthetic data generation.
