/**
 * MedART Series Configuration
 *
 * Adding or updating a subproject takes 1 entry inside `projects`:
 *   - `id` becomes the case-insensitive URL hash (e.g. `id: "DIR"` -> `https://medapt.cn/MedART/#DIR`).
 *   - Leave `teaser` as "" to render a crisp Iris-Coral vector schematic automatically,
 *     or point it to a local image (e.g. "assets/teasers/dir.png").
 */

window.MEDART_CONFIG = {
  site: {
    brand: "MedART",
    fullName: "Medical Adaptive Reconstruction & Tracking · RadioTherapy",
    dualMeanings: [
      {
        label: "Imaging & Motion",
        text: "Medical Adaptive Reconstruction & Tracking",
        accent: "iris"
      },
      {
        label: "Clinical Goal",
        text: "Medical Adaptive RadioTherapy",
        accent: "coral"
      }
    ],
    eyebrow: "MEDAPT RESEARCH SERIES · SHANGHAI JIAO TONG UNIVERSITY",
    tagline:
      "Uniting physics-informed modeling and generative AI across adaptive medical image reconstruction, deformable registration & motion tracking, and adaptive radiotherapy.",
    canonicalBaseUrl: "https://medapt.cn/MedART",
    labName: "MedAPT Group",
    labUrl: "https://medapt.cn/",
    githubOrgUrl: "https://github.com/MedAPT-group",
    contactEmail: "xia.li@sjtu.edu.cn",
    affiliation: "School of Biomedical Engineering, Shanghai Jiao Tong University",
    copyrightYear: "2026"
  },

  projects: [
    {
      id: "DIR",
      code: "MedART-DIR",
      shortLabel: "DIR",
      category: "Registration & Tracking",
      venue: "Near Completion",
      year: "2026",
      featured: true,
      status: "near-completion", // "near-completion" | "in-development" | "published" | "coming-soon"
      statusLabel: "Near Completion",
      visualType: "dir",
      teaser: "",
      title: "MedART-DIR: Physics-Consistent Deformable Image Registration for Adaptive Radiotherapy",
      authors: "MedAPT Group · School of Biomedical Engineering, Shanghai Jiao Tong University",
      summary:
        "Continuous, topology-preserving deformable image registration bridging planning CT, daily CBCT, and multi-phase 4D imaging for high-precision contour propagation and motion tracking.",
      highlights: [
        "Continuous spatio-temporal deformation fields with diffeomorphic and Jacobian regularization",
        "Cross-modality robustness across respiratory motion and large inter-fractional anatomical shifts",
        "Manuscript and public code repository nearing release"
      ],
      tags: ["Deformable Registration", "Motion Tracking", "Adaptive Radiotherapy"],
      links: {
        projectPage: "https://medapt.cn/MedART-DIR/",
        code: "https://github.com/MedAPT-group/MedART-DIR",
        paper: "",
        dataset: ""
      },
      bibtex: `@article{medart_dir_2026,
  title   = {MedART-DIR: Physics-Consistent Deformable Image Registration for Adaptive Radiotherapy},
  author  = {MedAPT Group},
  journal = {MedART Research Series},
  year    = {2026},
  url     = {https://medapt.cn/MedART/#DIR}
}`
    }
  ]
};
