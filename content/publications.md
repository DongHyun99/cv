<!--
  ## 논문 제목
  - date: 2026-09                      (정렬·연도 구분 기준)
  - venue: NeurIPS 2026
  - tag: Spotlight                     (선택: venue 옆에 " · "로 이어 붙는 정보. Oral / Spotlight / SCIE, Q1 ...)
  - topic: Vision-Language            (필터 버튼. 논문당 1–2개, 다른 논문과 같은 이름을 재사용)
  - authors: **Your Name***, Coauthor A*  (본인 이름은 **굵게**. 이름 바로 뒤 * † ‡ 는 위첨자)
  - note: * Equal contribution          (선택: 저자 줄 끝에 작게 표시)
  - thumb: images/sparsemm.png         (선택: 썸네일 이미지/PDF. 없으면 images/pubs/<short>.png|jpg|webp|pdf 자동 탐색, 그것도 없으면 short 글자)
  - short: SparseMM
  - paper / arxiv / pdf / code / project / slides / poster / video: 링크 (아직 없으면 soon → "coming soon" 표시)
  - abstract: 초록 (한 줄로. 있으면 논문 상세 화면에 표시)
  - figure: images/pubs/SparseMM-fig.png  (선택: 상세 화면 큰 그림. 없으면 images/pubs/<short>.pdf → 썸네일 순)
  - bibtex: files/bib/SparseMM.bib     (.bib 파일이면 버튼을 눌렀을 때 항목 아래에 펼쳐지고 Copy 버튼이 생김)
  그 아래 일반 문장은 한 줄 요약으로 표시됩니다(선택).
-->

## Foveated Compression: Selective High-Resolution Preservation for Token-Efficient VLMs
- date: 2026-10
- venue: NeurIPS 2026 Workshop: VLM4RWD
- tag: Conference, Poster
- topic: Vision-Language, Efficient Inference
- authors: **Donghyun Han***†, Jangho Park*, Yuseok Bae
- note: * Equal contribution · † Corresponding author
- short: Foveated Compression
- abstract: Visual tokens are a major source of inference cost in vision-language models, yet simple image downsampling remains a surprisingly strong compression baseline. This raises a complementary question: under a fixed token budget, where should visual fidelity be preserved? We introduce Foveated Compression, which encodes a full-resolution image once and represents it with a mixture of native- and compressed-resolution visual tokens. A behaviorally self-distilled Foveated Merger compresses local visual tokens while preserving compatibility with their native counterparts, and a lightweight Foveated Selector chooses one of nine spatial cells to retain at native resolution using exhaustive budget-matched intervention supervision. At 11.11% visual tokens, uniform Foveated Compression shows no significant paired difference from iso-token downsampling. At 20.99%, the learned selector significantly outperforms random and fixed allocation, but remains below strong whole-image resizing, showing that localized fidelity is not universally preferable. A budget-matched region-choice oracle reaches 82.73 macro accuracy versus 69.61 for the learned selector, revealing substantial headroom within the same spatial action space. Matched probing further shows that signals predicting when compression breaks the answer are substantially more accessible after language-model computation than to the lightweight prefill-free selector. These results expose complementary bottlenecks in region selection and compressed-region fidelity.
- arXiv: https://arxiv.org/abs/2610.07729
- code: https://github.com/Donghyun99/Foveated-Compression
- project: https://donghyun99.github.io/Foveated-Compression/
- bibtex: files/bib/FoveatedCompression.bib

## Robust Shadow Removal via Cross-Attentive Multi-Resolution Diffusion Models
- date: 2026-11-29
- venue: Neurocomputing
- tag: Journal
- topic: Image Restoration, Diffusion Models
- authors: **Donghyun Han**, Yuseok Bae, Byoung-Dai Lee
- short: CaDM-SR
- abstract: Shadow removal aims to restore visually consistent images by eliminating illumination artifacts while preserving structural and color fidelity. While recent CNN-, Transformer-, and diffusion-based methods have achieved strong results on individual benchmarks, their performance can degrade sharply under domain shifts—when shadow patterns, illumination conditions, or scene compositions differ from the training distribution—posing challenges for deployment in real-world scenarios. To address this challenge, we propose CaDM-SR (Cross-Attentive Multi-Resolution Diffusion Model for Shadow Removal), a diffusion framework designed to improve cross-dataset robustness. CaDM-SR integrates two conditionally trained diffusion branches operating at different spatial resolutions: a low-resolution branch that captures global scene structure and illumination distribution, and a high-resolution branch dedicated to restoring fine shadow boundaries and texture details. A Cross-Attentive Fusion Adapter (CAFA) bridges the two branches by injecting global contextual features into intermediate decoding layers of the high-resolution branch, while a cross-resolution consistency loss enforces structural alignment between their restoration outputs. To preserve visual fidelity in non-shadow regions, a mask-guided forward consistency sampling strategy anchors known regions to their forward diffusion trajectory during inference, limiting unnecessary generative distortion. Evaluation includes bidirectional AISTD↔SRD transfer, controlled retraining of representative recent baselines including a reimplementation of the structurally related Diff-Shadow, and a comparison with general-purpose image editing and inpainting foundation models, with WSRD evaluated as an additional unseen target using ground-truth-assisted masks. In the controlled comparisons, CaDM-SR achieves the best whole-image and perceptual (LPIPS) results in SRD-to-AISTD transfer and both WSRD evaluations, and shows limited source-dependent variation on WSRD. In-domain performance is not uniformly superior, and non-shadow and full-image results remain mixed in AISTD-to-SRD transfer, where the advantage of CaDM-SR is concentrated in the shadow region. Under the evaluated inference settings, the foundation models, applied without task-specific training, exhibit changes outside the shadow region or regeneration of content beneath it, and do not match CaDM-SR in whole-image accuracy on any evaluated dataset. These results support multi-resolution diffusion modeling with cross-attentive fusion as an effective approach to cross-dataset shadow removal within the evaluated datasets, resolution, and mask conditions.
- paper: https://www.sciencedirect.com/science/article/pii/S0925231226033023
- bibtex: files/bib/CaDM-SR.bib

## Learning to Orchestrate Vision Foundation Models for Multi-Task Dense Prediction
- date: 2027
- venue: AAAI 2027
- tag: Conference
- topic: Vision Foundation Models, Multi-Task Learning
- authors: **Donghyun Han**, Yuseok Bae, Jung Uk Kim, Hyung-Il Kim
- short: COVE
- abstract: Vision foundation models (VFMs) exhibit complementary strengths shaped by their pretraining objectives. Yet prevailing methods for multi-task dense prediction still train an entire backbone, either by fine-tuning it under multi-task supervision or by distilling multiple VFMs in an additional stage. We ask whether downstream learning can instead compose the frozen representations already available in foundation models. Dense tasks require composite representations that no individual expert provides alone. Realizing them is difficult: simple fusion yields only marginal gains over the best single expert, while learned routing tends to collapse toward candidates that are strong at initialization, starving newly initialized composers of training signal. We present COVE, which constructs pairwise composite candidates through Synergy Composers and routes among raw and composite candidates with a Task-Conditioned Router. To prevent this collapse, COVE combines Gaussian logit perturbation for exploration with counterfactual supervision that selectively increases under-credited routing allocations. On NYUD-v2 and PASCAL-Context, COVE matches or surpasses ViT-L-based methods on most tasks using a smaller frozen encoder pool and roughly half the computation of recent VFM-based competitors, while exceeding the best single frozen expert on every task.
- arxiv: https://arxiv.org/abs/2606.15765
- bibtex: files/bib/COVE.bib

## Task-adaptive Vision Experts Routing via Competency Learning Guided by Predictive Uncertainty
- date: 2026-04
- venue: ICT Express
- tag: Journal
- topic: Vision Foundation Models, Uncertainty
- authors: **Donghyun Han**, Yuseok Bae, Jung Uk Kim, Hyung-Il Kim
- short: TAVER
- abstract: Large-scale pre-trained vision models such as ViT, CLIP, and SAM provide strong foundations for diverse vision tasks, motivating recent Mixture-of-Experts (MoE) approaches that combine multiple experts. However, existing methods often rely on static or implicit routing strategies, limiting adaptability to task semantics and input characteristics. We propose a task-adaptive vision expert routing framework based on competency learning guided by predictive uncertainty. We define expert competency as the relative reduction in predictive uncertainty induced by inter-expert interaction, and formulate expert routing as a learning problem driven by this signal. Our method uses task embeddings derived from textual descriptions to guide expert routing, refines expert features through cross-expert interaction, and aggregates them adaptively into a unified representation. By directly optimizing routing and feature composition using an uncertainty-based competency signal, the model learns how expert collaboration improves task-specific prediction reliability. Extensive experiments on diverse vision tasks demonstrate superior generalization performance and adaptive routing behavior aligned with task semantics.
- paper: https://www.sciencedirect.com/science/article/pii/S2405959526000688
- bibtex: files/bib/TAVER.bib


## Shadow Feature Refinement Network: Progressive Feature Refinement based on Knowledge Distillation for Effective Shadow Removal
- date: 2025-12
- venue: Multimedia Systems
- tag: Journal
- topic: Image Restoration
- authors: **Donghyun Han**, Byoung-Dai Lee
- short: SFR-Net
- abstract: In the field of deep learning, has seen significant advancements; however, shadow removal remains a persistent challenge owing to the variable sizes and colors of shadows influenced by lighting conditions. This study proposes a novel shadow feature refinement network (SFR-Net), which leverages supervised learning, feature refinement loss, and knowledge distillation to enhance shadow removal performance. A dedicated post-processing algorithm is further introduced to restore natural color consistency in the generated shadow-free images. We evaluated our method on two public datasets: the adjusted image shadow triplet dataset (ISTD+) and the shadow removal dataset (SRD), which demonstrate strong generalization capabilities under diverse conditions. On ISTD+, our model achieved a root mean square error (RMSE) of 3.4627 and structural similarity index measure (SSIM) of 0.9382 across the entire image. On SRD, it recorded an RMSE of 4.3781 and an SSIM of 0.9341. These comprehensive results show that our approach performs competitively across both shadow and non-shadow regions while setting a promising direction for robust and perceptually natural shadow removal. Code is available at https://github.com/DongHyun99/SFRNet.
- paper: https://link.springer.com/article/10.1007/s00530-025-02036-5
- arxiv: https://arxiv.org/abs/2610.05325
- code: https://github.com/DongHyun99/SFRNet
- project: https://donghyun99.github.io/SFRNet/
- bibtex: files/bib/SFR-Net.bib