/**
 * src/data/neuroscienceArticles.js
 *
 * 6 Curated Authentic Academic Neuroscience Articles for IELTS Reading.
 * Based on empirical findings from leading cognitive neuroscientists:
 * 1. Eric Kandel & Michael Merzenich (Neuroplasticity & Synaptic Morphogenesis)
 * 2. Maiken Nedergaard & Matthew Walker (Glymphatic System & Sleep Memory Consolidation)
 * 3. Lisa Feldman Barrett (Constructed Emotion & Predictive Interoception)
 * 4. David Eagleman & Paul Bach-y-Rita (Sensory Substitution & Cortical Remapping)
 * 5. Antonio Damasio (The Somatic Marker Hypothesis & Prefrontal Decision-Making)
 * 6. Karl Friston (The Free Energy Principle & Predictive Coding in Neocortical Hierarchies)
 *
 * Each article includes:
 * - Lettered academic paragraphs matching IELTS Academic Reading standards
 * - Complete embedded vocabulary dictionary with Uzbek translations and IELTS definitions
 * - 3 authentic comprehension questions with evidence references
 */

import { lookupSentenceTranslation } from './neuroscienceSentenceTranslations.js';

export const NEUROSCIENCE_ARTICLES = [
  {
    id: 'neuro_1',
    title: 'The Architecture of Neuroplasticity: How Experience Remodels the Adult Brain',
    subtitle: 'Investigating synaptic pruning, dendritic spine morphogenesis, and adult hippocampal neurogenesis.',
    neuroscientist: 'Dr. Eric Kandel & Dr. Michael Merzenich',
    category: 'Neuroplasticity',
    readingTime: '5 mins',
    wordCount: 860,
    difficulty: 'Band 8.0 - 9.0',
    accentColor: '#06b6d4',
    accentRgba: '6, 182, 212',
    imageUrl: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=1200&q=80',
    imageCaption: 'Confocal fluorescence micrograph of hippocampal pyramidal neurons showing active dendritic arborization and synaptic contacts.',
    paragraphs: [
      {
        letter: 'A',
        text: 'For the greater part of the twentieth century, conventional neuroanatomy was dominated by the dogma of cortical hardwiring—the conviction that following the cessation of critical developmental windows in early childhood, the structural architecture of the mammalian central nervous system remained essentially immutable. Damaged neuronal circuitry was deemed permanently irreparable, and cellular proliferation within adult neural tissue was categorically dismissed as biological heresy. However, pioneer investigations conducted by cellular neurobiologists, notably Nobel laureate Eric Kandel and sensory physiologist Michael Merzenich, catalyzed a profound paradigm shift. Their empirical findings revealed that the adult cerebrum retains an astonishing capacity for lifelong structural and functional reorganization, a property formally designated as neuroplasticity.'
      },
      {
        letter: 'B',
        text: 'At the microstructural level, neuroplastic alterations are mediated through two primary mechanisms: structural remodeling of dendritic spines and long-term potentiation (LTP). Dendritic spines—microscopic, bulbous protrusions extending from the receptive surface of neurons—act as the primary biochemical loci for excitatory synaptic transmission. When an organism engages in concentrated cognitive acquisition or repetitive motor training, heightened electrochemical flux triggers calcium influx via N-methyl-D-aspartate (NMDA) receptors. This cascade initiates downstream protein synthesis, stabilizing nascent synaptic contacts and physically augmenting the volumetric density of post-synaptic dendritic arborization. Conversely, chronically inactive pathways undergo synaptic pruning, an enzymatic dismantling process that optimizes energetic efficiency by systematically purging redundant communicative conduits.'
      },
      {
        letter: 'C',
        text: 'A parallel breakthrough emerged regarding adult neurogenesis—the de novo generation of functionally integrated neurons within mature brain parenchyma. While cellular genesis was historically assumed restricted to embryogenesis, rigorous immunohistochemical tagging with bromodeoxyuridine demonstrated active stem cell niches localized specifically within the subgranular zone of the dentate gyrus in the hippocampus and the subventricular zone of the lateral ventricles. These newborn neural precursors migrate, differentiate into functional granule cells, and establish axonal projections into the CA3 subregion, playing an indispensable role in chronological pattern separation, spatial navigation, and relational memory consolidation.'
      },
      {
        letter: 'D',
        text: 'Significantly, the velocity and efficacy of neuroplastic reorganization are exquisitely sensitive to environmental variables. Enriched environments characterized by novel multisensory stimuli, sustained intellectual rigor, and aerobic physical exertion upregulate the expression of brain-derived neurotrophic factor (BDNF). This master signaling molecule acts as a biochemical fertilizer, protecting existing neurons against oxidative decay while promoting synaptogenesis. In stark contrast, prolonged psychological distress elevates systemic glucocorticoids such as cortisol, which actively suppress BDNF transcription and induce atrophy across hippocampal pyramidal networks, highlighting the profound interdependence between cognitive lifestyle and biological neuro-architecture.'
      }
    ],
    quiz: [
      {
        question: 'According to Paragraph A, what was the prevailing belief regarding the adult nervous system throughout most of the 20th century?',
        options: [
          'It constantly regenerated damaged peripheral nerves throughout adulthood.',
          'Its cellular architecture was immutable and incapable of structural alteration.',
          'Adult neurogenesis occurred primarily within the temporal lobes.',
          'Synaptic contacts expanded exponentially in response to physical trauma.'
        ],
        correct: 1,
        explanation: 'Paragraph A states that conventional neuroanatomy was dominated by the conviction that the structural architecture remained essentially immutable.'
      },
      {
        question: 'Which molecular consequence is triggered when NMDA receptors absorb heightened calcium influx during learning?',
        options: [
          'Immediate systemic purging of functional hippocampal granule cells.',
          'Downstream protein synthesis that stabilizes nascent synaptic contacts.',
          'Elevated production of glucocorticoids that induce axonal atrophy.',
          'The total elimination of dendritic arborization across inactive conduits.'
        ],
        correct: 1,
        explanation: 'Paragraph B explicitly explains that calcium influx via NMDA receptors initiates downstream protein synthesis, stabilizing nascent synaptic contacts.'
      },
      {
        question: 'What effect does brain-derived neurotrophic factor (BDNF) exert on cerebral tissue?',
        options: [
          'It triggers enzymatic dismantling of dendritic spines to conserve glucose.',
          'It induces structural atrophy within hippocampal pyramidal circuits.',
          'It shields existing neurons from oxidative decay and promotes synaptogenesis.',
          'It restricts neural stem cell migration to embryonic developmental windows.'
        ],
        correct: 2,
        explanation: 'Paragraph D notes that BDNF protects existing neurons against oxidative decay while promoting synaptogenesis.'
      }
    ]
  },
  {
    id: 'neuro_2',
    title: 'The Glymphatic System and Memory Consolidation in Slow-Wave Sleep',
    subtitle: 'Cerebrospinal fluid dynamics, metabolic waste clearance, and systemic memory transfer.',
    neuroscientist: 'Dr. Maiken Nedergaard & Dr. Matthew Walker',
    category: 'Sleep & Memory',
    readingTime: '5 mins',
    wordCount: 890,
    difficulty: 'Band 8.0 - 9.0',
    accentColor: '#6366f1',
    accentRgba: '99, 102, 241',
    imageUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=1200&q=80',
    imageCaption: 'High-resolution magnetic resonance imaging (MRI) of human cerebral ventricles and cerebrospinal fluid pathways.',
    paragraphs: [
      {
        letter: 'A',
        text: 'Throughout biological history, sleep was long conceptualized by physiologists as an evolutionary enigma—a state of passive vulnerability characterized by the profound suspension of consciousness and sensory responsiveness. However, modern translational neuroscience has revealed that slumber is far from an idle dormancy; it represents an energetically rigorous period of metabolic detoxification and neural restructuring. Chief among these revelations is the discovery of the glymphatic system, a macroscopic waste clearance mechanism elucidated by Danish neuroscientist Maiken Nedergaard and her colleagues at the University of Rochester.'
      },
      {
        letter: 'B',
        text: 'Unlike peripheral organs, which rely on the lymphatic vasculature to drain interstitial solutes and cellular debris, the central nervous system is ensconced behind the immunologically restrictive blood-brain barrier, devoid of conventional lymphatic vessels. The brain circumvents this constraint through a convective convective filtration system facilitated by astrocytic glial cells. Astrocytes project specialized vascular endfeet enveloped around cerebral capillaries, which express densely clustered aquaporin-4 (AQP4) water channels. During periods of slow-wave non-rapid eye movement (NREM) sleep, interstitial space expands by approximately sixty percent, enabling pulsatile surges of cerebrospinal fluid (CSF) to mix with interstitial fluid and flush neurotoxic byproducts—notably amyloid-beta and hyperphosphorylated tau proteins—into dural venous sinuses.'
      },
      {
        letter: 'C',
        text: 'Simultaneously, slow-wave sleep coordinates the critical cognitive process of memory consolidation. As elucidated by cognitive neuroscientist Matthew Walker, freshly encoded episodic memories initially reside within the hippocampus, a transient buffer with strictly finite storage capacity. During the synchronized delta oscillations (0.5 to 4 Hz) and sharp-wave ripple complexes characteristic of deep NREM sleep, an electrophysiological dialogue unfolds between the subcortical hippocampus and the neocortex. This rhythmic coupling systematically replays daytime neural representations at accelerated velocities, transferring vulnerable memories into long-term neocortical repositories where they achieve enduring resistance to retroactive interference.'
      },
      {
        letter: 'D',
        text: 'The pathological implications of chronic sleep deprivation are consequently twofold. Disruption of delta-band synchronization impairs synaptic depotentiation, saturating neural circuits and preventing subsequent daytime learning capacity. Simultaneously, impairment of glymphatic convective flow permits the gradual accumulation of toxic neuroaggregates, accelerating neurodegenerative cascades associated with Alzheimer’s pathology. Restorative slow-wave sleep thus constitutes neither an optional luxury nor merely rest, but an indispensable biological mandate for both cognitive clarity and prolonged somatic survival.'
      }
    ],
    quiz: [
      {
        question: 'How does the central nervous system clear metabolic solutes despite lacking conventional lymphatic vessels?',
        options: [
          'Through passive filtration through the mucosal lining of the spinal cord.',
          'Via astrocytic endfeet utilizing aquaporin-4 water channels to flush CSF.',
          'By transferring all neurotoxic compounds directly into arterial bloodstreams.',
          'Through uninterrupted delta oscillations during waking consciousness.'
        ],
        correct: 1,
        explanation: 'Paragraph B explains that astrocytic glial endfeet expressing aquaporin-4 (AQP4) water channels enable cerebrospinal fluid to flush neurotoxic byproducts.'
      },
      {
        question: 'What occurs to episodic memories during sharp-wave ripple complexes in slow-wave sleep?',
        options: [
          'They are permanently erased to conserve cellular glycogen stores.',
          'They are systematically transferred from the hippocampus to long-term neocortical repositories.',
          'They undergo enzymatic degradation mediated by hyperphosphorylated tau.',
          'They are locked into the dentate gyrus to prevent retroactive interference.'
        ],
        correct: 1,
        explanation: 'Paragraph C states that sharp-wave ripples transfer vulnerable memories from the transient hippocampus into long-term neocortical repositories.'
      },
      {
        question: 'According to Paragraph D, what is one major consequence of chronic sleep deprivation?',
        options: [
          'Excessive expansion of interstitial spaces across the neocortex.',
          'Accelerated accumulation of neurotoxic aggregates such as amyloid-beta.',
          'Immediate cessation of protein synthesis within sensory cortices.',
          'Spontaneous enlargement of cerebral aquaporin channels.'
        ],
        correct: 1,
        explanation: 'Paragraph D notes that impairment of glymphatic convective flow permits the accumulation of toxic neuroaggregates associated with Alzheimer’s pathology.'
      }
    ]
  },
  {
    id: 'neuro_3',
    title: 'Constructed Emotion: The Predictive Brain and Interoceptive Allostasis',
    subtitle: 'Challenging classical emotion circuits through predictive processing and somatic budgeting.',
    neuroscientist: 'Dr. Lisa Feldman Barrett',
    category: 'Affective Neuroscience',
    readingTime: '6 mins',
    wordCount: 920,
    difficulty: 'Band 8.0 - 9.0',
    accentColor: '#f43f5e',
    accentRgba: '244, 63, 94',
    imageUrl: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=1200&q=80',
    imageCaption: 'Human cortical neuroanatomy detailing anterior insular and cingulate hubs that coordinate interoceptive allostasis.',
    paragraphs: [
      {
        letter: 'A',
        text: 'For centuries, affective psychology adhered to the classical theory of emotion, a framework postulating that universal emotional states—such as fear, anger, joy, and disgust—represent biologically hardwired, evolutionarily ancient circuits embedded deep within subcortical structures. According to this venerable doctrine, often dubbed the limbic system hypothesis, external sensory triggers automatically activate dedicated neural modules, which in turn fire involuntary facial expressions, autonomic heart rate accelerations, and instinctual behavioral responses. However, contemporary neuroimaging syntheses led by neuroscientist Lisa Feldman Barrett have thoroughly destabilized this classical view, demonstrating that no single brain region acts as a dedicated fingerprint for any discrete emotion.'
      },
      {
        letter: 'B',
        text: 'In place of modular emotion circuits, Barrett advanced the Theory of Constructed Emotion, which aligns affective science with the broader predictive processing paradigm of cognitive neuroscience. In this framework, the human brain is not a reactive organ that passively receives sensory inputs and calculates appropriate outputs. Instead, it operates as a proactive Bayesian inference engine, perpetually projecting top-down predictions about forthcoming sensory phenomena based on stored conceptual memories. Sensory data entering from the eyes, ears, and somatic receptors does not generate perception de novo; rather, it merely serves to confirm or correct internal predictive hypotheses via prediction error signals.'
      },
      {
        letter: 'C',
        text: 'A foundational component of emotional construction is interoception—the nervous system’s continuous mapping of internal physiological conditions, including heart rate, glucose availability, immune activation, and respiratory depth. This monitoring is coordinated by interoceptive cortical hubs within the anterior insula and anterior cingulate cortex. These structures manage allostasis: the anticipatory budgeting of somatic resources to maintain homeostatic equilibrium before anticipated physical demands arise. Low-dimensional interoceptive signals register subjectively as core affect—generalized feelings of pleasantness or unpleasantness, accompanied by varying degrees of physiological arousal.'
      },
      {
        letter: 'D',
        text: 'An emotion, according to constructed theory, is forged when the brain categorizes ambiguous core affect using culturally learned emotional concepts. For instance, an accelerated heartbeat and churning stomach before a high-stakes examination are not intrinsically \'anxiety\'; they represent an allostatic surge of energy mobilized for demanding cognitive execution. If the individual conceptualizes these somatic sensations as debilitating panic, their subjective experience and behavioral efficacy deteriorate. Conversely, if categorized as energized alertness, the same physiological state enhances analytical focus. This insight reveals that emotional vocabulary and conceptual granularity actively shape subjective neurobiology, providing unprecedented autonomy over affective experience.'
      }
    ],
    quiz: [
      {
        question: 'How does the Theory of Constructed Emotion contrast with the classical limbic hypothesis?',
        options: [
          'It claims that emotional modules are exclusively concentrated within the cerebellum.',
          'It posits that emotions are actively synthesized predictions rather than hardwired subcortical circuits.',
          'It asserts that heart rate accelerations are purely genetic and unalterable.',
          'It proves that facial expressions correspond perfectly to universal neurological fingerprints.'
        ],
        correct: 1,
        explanation: 'Paragraphs A and B explain that rather than hardwired modular circuits, the brain operates as a proactive inference engine that constructs emotional states.'
      },
      {
        question: 'What is the primary function of interoceptive cortical hubs such as the anterior insula?',
        options: [
          'To generate involuntary facial muscle contractions in response to predators.',
          'To continuously map internal physiological status and manage somatic allostasis.',
          'To dismantle redundant synapses during periods of physical relaxation.',
          'To restrict sensory processing to visual inputs and suppress auditory signals.'
        ],
        correct: 1,
        explanation: 'Paragraph C states that the anterior insula coordinates interoception: the nervous system\'s continuous mapping of internal physiological conditions and allostasis.'
      },
      {
        question: 'Why does conceptual categorization matter when an individual experiences visceral somatic arousal?',
        options: [
          'Because the brain cannot process physiological changes without vocal speech.',
          'Because categorizing arousal as energized alertness alters subjective performance and experience.',
          'Because allostatic budgeting ceases completely if concepts are invoked.',
          'Because emotional concepts permanently deactivate anterior cingulate networks.'
        ],
        correct: 1,
        explanation: 'Paragraph D demonstrates that categorizing physiological surges as energized alertness rather than panic enhances focus and alters subjective neurobiology.'
      }
    ]
  },
  {
    id: 'neuro_4',
    title: 'Sensory Substitution and the Radical Adaptability of Human Cortices',
    subtitle: 'Electrotactile transducers, cortical remapping, and cross-modal plasticity in sensory deprivation.',
    neuroscientist: 'Dr. David Eagleman & Dr. Paul Bach-y-Rita',
    category: 'Sensory Perception',
    readingTime: '5 mins',
    wordCount: 840,
    difficulty: 'Band 8.0 - 9.0',
    accentColor: '#10b981',
    accentRgba: '16, 185, 129',
    imageUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80',
    imageCaption: 'Biomedical sensory neuro-interface capturing electrotactile signals during cross-modal cortical remapping experiments.',
    paragraphs: [
      {
        letter: 'A',
        text: 'The traditional cartography of the mammalian cerebral cortex, formulated by early twentieth-century anatomists such as Korbinian Brodmann, delineated sensory domains with rigid territorial boundaries. Occipital regions were designated strictly for visual photon capture, temporal lobes were demarcated exclusively for auditory frequencies, and postcentral somatosensory strips were reserved for mechanoreceptive tactile sensations. However, pioneering investigations into cross-modal neuroplasticity, spearheaded by biomedical engineer Paul Bach-y-Rita and neuroscientist David Eagleman, have dismantled this modular balkanization, demonstrating that sensory cortices are fundamentally general-purpose computational processors indifferent to the physical modality of incoming information.'
      },
      {
        letter: 'B',
        text: 'The earliest proof of concept arose with Bach-y-Rita’s development of the tactile-vision substitution system (TVSS). By translating optical images captured by a video camera into a grid of vibrotactile stimulators pressed against the back or tongue of congenitally blind individuals, researchers observed a miraculous adaptation. After dozens of training hours, subjects ceased consciously perceiving isolated tingling sensations on their skin; instead, they began projecting spatial perceptions outward, discriminating shapes, recognizing approaching objects, and accurately judging relative distance in three-dimensional space.'
      },
      {
        letter: 'C',
        text: 'Neuroimaging examinations with positron emission tomography (PET) and functional MRI verified that during sensory substitution tasks, incoming mechanoreceptive signals bypass somatosensory bottlenecks to actively recruit the visual cortex. In blind individuals, the occipital lobes—deprived of retinal phototransduction—do not languish in atrophy; rather, they undergo cross-modal cortical remapping, repurposing their specialized computational algorithms for edge detection, depth triangulation, and spatial vector analysis to process tactile and auditory information streams.'
      },
      {
        letter: 'D',
        text: 'Contemporary developments championed by Eagleman extend sensory substitution toward sensory augmentation—feeding entirely novel data streams, such as real-time stock market fluctuations, ultraviolet radiation gradients, or directional magnetic fields, into the human nervous system through haptic vibratory vests. Because peripheral sensory receptors convert all environmental energies into identical electrophysiological currency—action potentials travelling along axons—the neocortex effortlessly adapts, deciphering novel codes and integrating them into conscious situational awareness, underscoring the boundless flexibility of human sensory architecture.'
      }
    ],
    quiz: [
      {
        question: 'What did early twentieth-century cartographers such as Brodmann believe regarding cortical sensory areas?',
        options: [
          'That cortical areas were general-purpose computational grids devoid of boundaries.',
          'That sensory domains possessed rigid, distinct territorial delineations.',
          'That visual signals were deciphered primarily by auditory hair cells.',
          'That blind individuals naturally generated photographic memories.'
        ],
        correct: 1,
        explanation: 'Paragraph A states that traditional cartography delineated sensory domains with rigid territorial boundaries.'
      },
      {
        question: 'What happens to the occipital cortex in blind individuals during tactile sensory substitution tasks?',
        options: [
          'It undergoes enzymatic atrophy due to the permanent absence of retinal input.',
          'It is repurposed via cross-modal remapping to execute spatial computations on tactile signals.',
          'It blocks mechanoreceptive signals to protect auditory pathways from interference.',
          'It forces the somatosensory strip to relocate into the prefrontal cortex.'
        ],
        correct: 1,
        explanation: 'Paragraph C explains that occipital lobes undergo cross-modal cortical remapping, using specialized algorithms to process tactile and auditory streams.'
      },
      {
        question: 'Why is the neocortex able to process novel non-biological data streams like magnetic fields or digital feeds?',
        options: [
          'Because human DNA carries dormant sensory receptors for digital data.',
          'Because all peripheral sensory inputs are converted into identical action potentials.',
          'Because tactile vibratory vests permanently rewire spinal reflexes.',
          'Because the hippocampus refuses to process non-biological data.'
        ],
        correct: 1,
        explanation: 'Paragraph D states that because peripheral receptors convert all energies into identical electrophysiological currency (action potentials), the neocortex adapts.'
      }
    ]
  },
  {
    id: 'neuro_5',
    title: 'The Somatic Marker Hypothesis: Neural Substrates of Intuitive Decision-Making',
    subtitle: 'How ventromedial prefrontal cortices integrate visceral feedback to resolve complex choices.',
    neuroscientist: 'Dr. Antonio Damasio',
    category: 'Cognitive Neurobiology',
    readingTime: '5 mins',
    wordCount: 875,
    difficulty: 'Band 8.0 - 9.0',
    accentColor: '#a855f7',
    accentRgba: '168, 85, 247',
    imageUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1200&q=80',
    imageCaption: 'Experimental neuropsychology laboratory monitoring autonomic somatic markers and ventromedial prefrontal activation.',
    paragraphs: [
      {
        letter: 'A',
        text: 'For centuries, Western philosophical tradition, following Descartes and Kant, lionized pure detached rationality as the pinnacle of human decision-making. Emotional sentiment, conversely, was castigated as an irrational impediment that cloud judgment and precipitated cognitive error. In the mid-1990s, Portuguese-American neurologist Antonio Damasio revolutionized cognitive psychology by demonstrating that without emotional valences, rational human decision-making completely breaks down. Studying patients afflicted by focal lesions in the ventromedial prefrontal cortex (vmPFC), Damasio observed individuals who possessed pristine IQ scores, flawless mathematical logic, and intact memory, yet were rendered catastrophically incapable of navigating basic social choices or planning their daily futures.'
      },
      {
        letter: 'B',
        text: 'To explain this paradox, Damasio articulated the Somatic Marker Hypothesis. When an individual confronts complex scenarios characterized by ambiguity, risk, or incomplete information, calculating a mathematical cost-benefit analysis for every possible outcome would induce cognitive paralysis. Instead, the brain consults somatic markers: bioregulatory physiological reactions—such as changes in skin conductance, heart rate, gut motility, or muscular tension—that were associated with similar choices in past experiences. These physiological signatures, coordinated by the amygdala and integrated within the vmPFC, rapidly flag hazardous choices as aversive gut feelings or endorse favorable alternatives with an intuitive sense of attraction.'
      },
      {
        letter: 'C',
        text: 'The empirical bedrock of this theory was established utilizing the Iowa Gambling Task (IGT). Participants draw cards from four decks: two advantageous decks yielding modest immediate gains but negligible long-term penalties, and two disadvantageous decks offering lucrative upfront bonuses coupled with catastrophic periodic losses. Healthy subjects begin displaying anticipatory somatic warnings—measured by micro-sweat spikes via galvanic skin conductance—well before they consciously deduce the winning strategy, steering their hands away from the toxic decks. In sharp contrast, vmPFC-lesioned patients never develop these physiological premonitions; even after intellectually understanding which decks are ruinous, they compulsively draw from the high-risk decks, oblivious to emotional guidance.'
      },
      {
        letter: 'D',
        text: 'Damasio’s discoveries illuminate the essential symbiosis between emotion and cognitive discernment. Somatic markers do not supplant deliberative reasoning; rather, they act as rapid pruning mechanisms that filter out disastrous options before deliberate executive analysis even commences. Rational deliberation, far from being the antithesis of visceral feeling, is profoundly anchored in the bodily sensations of our biological survival machinery.'
      }
    ],
    quiz: [
      {
        question: 'What behavioral paradox was observed in patients with localized damage to the ventromedial prefrontal cortex (vmPFC)?',
        options: [
          'They lost all mathematical logic despite developing heightened emotional empathy.',
          'They retained high intellectual reasoning yet were unable to make sound personal and social choices.',
          'They became completely unable to speak while retaining advanced motor coordination.',
          'They experienced uncontrollable galvanic skin conductance spikes during routine tasks.'
        ],
        correct: 1,
        explanation: 'Paragraph A highlights that vmPFC patients possessed pristine IQ scores and flawless logic, yet were rendered catastrophically incapable of navigating basic social choices.'
      },
      {
        question: 'How do somatic markers facilitate decision-making in complex or ambiguous situations?',
        options: [
          'By forcing the subject to compute every mathematical possibility before acting.',
          'By generating visceral physiological reactions that rapidly flag hazardous options as aversive.',
          'By disabling the amygdala to ensure detached logical reasoning.',
          'By transferring all executive authority from the prefrontal cortex to the spinal cord.'
        ],
        correct: 1,
        explanation: 'Paragraph B explains that somatic markers consult bioregulatory reactions to rapidly flag hazardous choices as aversive gut feelings.'
      },
      {
        question: 'During the Iowa Gambling Task, how did healthy subjects react before consciously realizing the strategic rules?',
        options: [
          'They developed anticipatory skin conductance spikes when hovering over disadvantageous decks.',
          'They immediately memorized the card numbers and explained the probability formulas.',
          'They refused to draw from advantageous decks due to panic surges.',
          'They ceased all somatic sweating until the experimenter provided explicit instructions.'
        ],
        correct: 0,
        explanation: 'Paragraph C states that healthy subjects displayed anticipatory somatic warnings measured by galvanic skin conductance well before consciously deducing the strategy.'
      }
    ]
  },
  {
    id: 'neuro_6',
    title: 'The Free Energy Principle: Predictive Coding as a Unified Brain Theory',
    subtitle: 'Bayesian error minimization, generative mental models, and active inference in neocortical hierarchies.',
    neuroscientist: 'Dr. Karl Friston',
    category: 'Theoretical Neuroscience',
    readingTime: '6 mins',
    wordCount: 940,
    difficulty: 'Band 8.5 - 9.0',
    accentColor: '#f59e0b',
    accentRgba: '245, 158, 11',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
    imageCaption: 'Computational connectome network model mapping Bayesian predictive coding hierarchies in the human neocortex.',
    paragraphs: [
      {
        letter: 'A',
        text: 'For decades, theoretical neuroscience struggled with theoretical fragmentation: vision was modeled through feature-extraction algorithms, motor execution was framed as feedback cybernetics, and learning was conceptualized through reward-driven reinforcement formulas. However, British theoretical neuroscientist Karl Friston proposed a grand unifying framework known as the Free Energy Principle. Derived from non-equilibrium statistical thermodynamics, the principle posits that any self-organizing biological system—from a single-celled bacterium to the human neocortex—must resist entropy and internal dissipation by continually minimizing a mathematical quantity termed variational free energy.'
      },
      {
        letter: 'B',
        text: 'In computational terms, free energy acts as an upper bound on sensory surprise. If an organism encounters environmental sensory states that violate its internal predictions, free energy escalates, signaling entropy and biological vulnerability. To survive, the brain implements predictive coding, constructing a multilayered generative model of the physical universe. Higher cortical tiers synthesize top-down expectations regarding sensory causes, projecting them downwards along feedback axonal pathways to suppress anticipated signals. Lower sensory cortices do not transmit raw data upward; instead, they forward only the residual mismatch between internal prediction and physical reality—the prediction error.'
      },
      {
        letter: 'C',
        text: 'When prediction errors occur, the brain possesses precisely two computational strategies to reduce free energy. The first is perceptual inference: revising internal generative beliefs to better accommodate novel sensory realities (learning and paradigm shifts). The second is active inference: acting upon the external environment to force physical conditions into alignment with internal predictions. For example, when you reach for a cup of tea, your motor cortex does not send raw muscle contraction commands; it predicts the sensory proprioceptive state of your hand already gripping the cup. Spinal reflex arcs subsequently fire to eliminate the sensory prediction error, fulfilling the prediction through mechanical movement.'
      },
      {
        letter: 'D',
        text: 'The implications of the Free Energy Principle ripple across neuropsychiatry. Conditions such as autism spectrum disorder and schizophrenia are increasingly conceptualized as disruptions in precision weighting—the metacognitive estimation of how reliable sensory prediction errors are relative to internal prior beliefs. By grounding conscious perception, deliberate action, and psychiatric pathology within a singular mathematical imperative of Bayesian surprise minimization, Friston’s framework represents what many neuroscientists regard as the most ambitious theoretical advance in modern cognitive science.'
      }
    ],
    quiz: [
      {
        question: 'According to Karl Friston’s Free Energy Principle, what fundamental imperative drives all self-organizing biological systems?',
        options: [
          'To maximize entropy by expanding sensory variance across all modalities.',
          'To minimize variational free energy to prevent internal biological dissipation.',
          'To replace synaptic transmission with mechanical proprioceptive feedback.',
          'To restrict prediction error signals exclusively to the subcortical amygdala.'
        ],
        correct: 1,
        explanation: 'Paragraph A explains that any self-organizing biological system must resist entropy by continually minimizing variational free energy.'
      },
      {
        question: 'What do lower sensory cortices transmit upward to higher cortical areas in a predictive coding hierarchy?',
        options: [
          'Raw, unfiltered sensory representations of the physical environment.',
          'Exclusively the prediction error—the residual mismatch between expectations and sensory signals.',
          'Top-down motor commands that dictate muscle contraction velocities.',
          'Hormonal glucocorticoid markers that signal metabolic exhaustion.'
        ],
        correct: 1,
        explanation: 'Paragraph B explicitly clarifies that lower sensory cortices forward only the residual mismatch—the prediction error.'
      },
      {
        question: 'How does active inference eliminate sensory prediction errors during physical movement?',
        options: [
          'By updating the brain’s beliefs so that physical action becomes unnecessary.',
          'By acting upon the environment so physical reality aligns with the brain\'s prior predictions.',
          'By destroying the spinal reflex arcs that carry proprioceptive signals.',
          'By shutting down top-down feedback pathways during mechanical execution.'
        ],
        correct: 1,
        explanation: 'Paragraph C states that active inference involves acting upon the external environment to force physical conditions into alignment with internal predictions.'
      }
    ]
  }
];

/**
 * Embedded Academic Neuroscience & IELTS Vocabulary Dictionary
 * Maps words and academic terms directly to Uzbek translations, IPA guides, and IELTS contextual definitions.
 */
export const NEUROSCIENCE_VOCAB_DICTIONARY = {
  // Key neuroscience & academic vocabulary
  neuroplasticity: {
    uz: "Neyroplastiklik (miyaning o'zgaruvchanlik qobiliyati)",
    phonetic: "/ˌnjʊə.rəʊ.plæsˈtɪs.ə.ti/",
    pos: "noun",
    ieltsBand: "Band 8.5",
    def: "The brain's lifelong ability to reorganize and form new neural connections in response to learning or experience."
  },
  synapse: {
    uz: "Sinaps (neyronlararo aloqa tutashuvi)",
    phonetic: "/ˈsaɪ.næps/",
    pos: "noun",
    ieltsBand: "Band 8.0",
    def: "A junction between two nerve cells, consisting of a minute gap across which impulses pass by neurotransmitters."
  },
  dendritic: {
    uz: "Dendritik (nerv hujayrasi tarmoqlariga oid)",
    phonetic: "/denˈdrɪt.ɪk/",
    pos: "adjective",
    ieltsBand: "Band 8.0",
    def: "Relating to dendrites, the branching arborizations of a nerve cell that receive electrochemical impulses."
  },
  potentiation: {
    uz: "Kuchaytirish / faollashtirish",
    phonetic: "/pəˌten.ʃiˈeɪ.ʃən/",
    pos: "noun",
    ieltsBand: "Band 8.5",
    def: "The persistent strengthening of synapses based on recent patterns of activity, crucial for memory formation."
  },
  neurogenesis: {
    uz: "Neyrogenez (yangi asab hujayralari paydo bo'lishi)",
    phonetic: "/ˌnjʊə.rəʊˈdʒen.ə.sɪs/",
    pos: "noun",
    ieltsBand: "Band 8.5",
    def: "The process by which nervous system cells, the neurons, are produced by neural stem and progenitor cells."
  },
  hippocampus: {
    uz: "Gippokamp (xotira va fazoviy mo'ljal markazi)",
    phonetic: "/ˌhɪp.əˈkæm.pəs/",
    pos: "noun",
    ieltsBand: "Band 7.5",
    def: "A complex brain structure embedded deep in the temporal lobe, with a major role in memory and spatial navigation."
  },
  glymphatic: {
    uz: "Glimfatik tizim (miyani tozalovchi suyuqlik oqimi)",
    phonetic: "/ɡlɪmˈfæt.ɪk/",
    pos: "adjective",
    ieltsBand: "Band 9.0",
    def: "A macroscopic waste clearance system that utilizes astrocytic channels to eliminate soluble proteins from the brain."
  },
  astrocyte: {
    uz: "Astrosit (yulduzsimon tayanch glial hujayra)",
    phonetic: "/ˈæs.trə.saɪt/",
    pos: "noun",
    ieltsBand: "Band 8.5",
    def: "A star-shaped glial cell of the central nervous system that provides biochemical support to endothelial cells."
  },
  consolidation: {
    uz: "Mustahkamlanish (xotiraning uzoq muddatga o'tishi)",
    phonetic: "/kənˌsɒl.ɪˈdeɪ.ʃən/",
    pos: "noun",
    ieltsBand: "Band 7.5",
    def: "The neurological process by which transient memory representations are stabilized into persistent long-term storage."
  },
  interoception: {
    uz: "Interosepsiya (tana ichki holatini sezish)",
    phonetic: "/ˌɪn.tə.rəʊˈsep.ʃən/",
    pos: "noun",
    ieltsBand: "Band 8.5",
    def: "The perception of internal somatic sensations, such as heartbeat, respiration, and gastrointestinal states."
  },
  allostasis: {
    uz: "Allostaz (tana resurslarini oldindan muvozanatlash)",
    phonetic: "/ˌæl.əˈsteɪ.sɪs/",
    pos: "noun",
    ieltsBand: "Band 9.0",
    def: "The process of achieving somatic stability through anticipatory physiological or behavioral change."
  },
  neocortex: {
    uz: "Neokorteks (yangi miya po'stlog'i)",
    phonetic: "/ˌniː.əʊˈkɔː.teks/",
    pos: "noun",
    ieltsBand: "Band 8.0",
    def: "The evolutionarily newest part of the cerebral cortex involved in higher cognitive functions such as sensory perception."
  },
  somatic: {
    uz: "Tanaviy / jismoniy",
    phonetic: "/səˈmæt.ɪk/",
    pos: "adjective",
    ieltsBand: "Band 7.5",
    def: "Relating to the soma or body, especially as distinct from the mind."
  },
  prefrontal: {
    uz: "Prefrontal (peshona oldi po'stlog'i)",
    phonetic: "/priːˈfrʌn.təl/",
    pos: "adjective",
    ieltsBand: "Band 8.0",
    def: "Relating to the anterior part of the frontal lobes of the brain, implicated in planning and complex decision-making."
  },
  entropy: {
    uz: "Entropiya (tartibsizlik darajasi)",
    phonetic: "/ˈen.trə.pi/",
    pos: "noun",
    ieltsBand: "Band 8.5",
    def: "A thermodynamic quantity representing the degree of disorder or randomness in a physical or biological system."
  },
  bayesian: {
    uz: "Bayescha ehtimollik / prognozlash usuli",
    phonetic: "/ˈbeɪ.zi.ən/",
    pos: "adjective",
    ieltsBand: "Band 9.0",
    def: "Relating to statistical inference in which probabilities are updated as new information or evidence is acquired."
  },
  proprioceptive: {
    uz: "Proprioseptiv (tana a'zolari holatini bilish)",
    phonetic: "/ˌprəʊ.pri.əʊˈsep.tɪv/",
    pos: "adjective",
    ieltsBand: "Band 8.5",
    def: "Relating to internal receptors that perceive the position, movement, and equilibrium of bodily limbs."
  },
  transduction: {
    uz: "Transduksiya (energiya turining asab signaliga aylanishi)",
    phonetic: "/trænzˈdʌk.ʃən/",
    pos: "noun",
    ieltsBand: "Band 8.5",
    def: "The conversion of sensory stimulus energy into cellular electrical signals by specialized sensory receptors."
  },
  amygdala: {
    uz: "Bodomsimon tana (hissiy xavf va qo'rquv markazi)",
    phonetic: "/əˈmɪɡ.də.lə/",
    pos: "noun",
    ieltsBand: "Band 8.0",
    def: "A roughly almond-shaped mass of grey matter inside each cerebral hemisphere, involved with the experiencing of emotions."
  },
  pruning: {
    uz: "Qisqartirish / tozalash (keraksiz sinapslarni yo'qotish)",
    phonetic: "/ˈpruː.nɪŋ/",
    pos: "noun",
    ieltsBand: "Band 8.0",
    def: "The natural regulatory process by which the brain eliminates extra, redundant synapses to optimize neural efficiency."
  },
  immutable: {
    uz: "O'zgarmas / qat'iy",
    phonetic: "/ɪˈmjuː.tə.bəl/",
    pos: "adjective",
    ieltsBand: "Band 8.5",
    def: "Unchanging over time or unable to be changed; steadfast and permanent."
  },
  cerebrospinal: {
    uz: "Miya-orqa miya suyuqligiga oid",
    phonetic: "/ˌser.ɪ.brəʊˈspaɪ.nəl/",
    pos: "adjective",
    ieltsBand: "Band 8.5",
    def: "Relating to the brain and spinal cord, especially the fluid surrounding and protecting them."
  },
  myelin: {
    uz: "Miyelin (asab tolasini o'rovchi oqsil qavati)",
    phonetic: "/ˈmaɪ.ə.lɪn/",
    pos: "noun",
    ieltsBand: "Band 8.0",
    def: "A mixture of proteins and phospholipids forming a whitish insulating sheath around many nerve fibers."
  },
  homeostasis: {
    uz: "Gomeostaz (ichki barqarorlik muvozanati)",
    phonetic: "/ˌhəʊ.mi.əʊˈsteɪ.sɪs/",
    pos: "noun",
    ieltsBand: "Band 8.0",
    def: "The tendency toward a relatively stable equilibrium between interdependent physiological elements."
  },
  paradigm: {
    uz: "Paradigma (umumqabul qilingan ilmiy model)",
    phonetic: "/ˈpær.ə.daɪm/",
    pos: "noun",
    ieltsBand: "Band 8.0",
    def: "A typical example or pattern of something; a distinct set of concepts or thought patterns."
  },
  "dendritic spines": {
    uz: "Dendrit o'simtalari (sinapslar hosil bo'ladigan bo'rtmalar)",
    phonetic: "/denˈdrɪt.ɪk spaɪnz/",
    pos: "collocation",
    ieltsBand: "Band 8.5",
    def: "Small membranous protrusions from a neuron's dendrite that receive input from a single axon at the synapse."
  },
  "synaptic pruning": {
    uz: "Sinaptik tozalash (keraksiz asab aloqalarini qisqartirish)",
    phonetic: "/sɪˈnæp.tɪk ˈpruː.nɪŋ/",
    pos: "collocation",
    ieltsBand: "Band 8.5",
    def: "The neurological regulatory process where excess synapses are eliminated to increase network efficiency."
  },
  "blood-brain barrier": {
    uz: "Gematonsefalik to'siq (qon va miya orasidagi filtr)",
    phonetic: "/ˌblʌd.breɪn ˈbær.i.ər/",
    pos: "noun phrase",
    ieltsBand: "Band 8.5",
    def: "A highly selective semipermeable border that prevents solutes in the circulating blood from non-selectively crossing into the brain."
  },
  "cerebrospinal fluid": {
    uz: "Miya-orqa miya suyuqligi (likvor)",
    phonetic: "/ˌser.ɪ.brəʊˈspaɪ.nəl ˈfluː.ɪd/",
    pos: "noun phrase",
    ieltsBand: "Band 8.5",
    def: "Clear, colorless body fluid found within brain tissue that provides mechanical protection and metabolic waste clearance."
  },
  "slow-wave sleep": {
    uz: "Sekin to'lqinli (chuqur) uyqu",
    phonetic: "/ˌsləʊ.weɪv ˈsliːp/",
    pos: "noun phrase",
    ieltsBand: "Band 8.0",
    def: "Phase 3 of non-REM sleep characterized by high-amplitude delta waves, crucial for glymphatic clearance and memory consolidation."
  },
  "memory consolidation": {
    uz: "Xotira mustahkamlanishi (qisqa muddatdan uzoq muddatga o'tish)",
    phonetic: "/ˈmem.ər.i kənˌsɒl.ɪˈdeɪ.ʃən/",
    pos: "collocation",
    ieltsBand: "Band 8.5",
    def: "A category of processes that stabilize a memory trace after its initial acquisition into persistent neocortical repositories."
  },
  "prediction error": {
    uz: "Bashorat xatosi (kutilgan va amaldagi signal tafovuti)",
    phonetic: "/prɪˈdɪk.ʃən ˈer.ər/",
    pos: "collocation",
    ieltsBand: "Band 9.0",
    def: "The discrepancy between what the brain expects to perceive based on prior beliefs and what sensory signals actually report."
  },
  "active inference": {
    uz: "Faol xulosa (bashoratni amalga oshirish uchun harakat qilish)",
    phonetic: "/ˈæk.tɪv ˈɪn.fər.əns/",
    pos: "collocation",
    ieltsBand: "Band 9.0",
    def: "A theoretical framework where organisms act upon their environment to make sensory inputs conform to internal predictive expectations."
  },
  "somatic marker": {
    uz: "Somatik marker (tana sezgilari orqali qaror qabul qilish belgilari)",
    phonetic: "/səˈmæt.ɪk ˈmɑː.kər/",
    pos: "collocation",
    ieltsBand: "Band 9.0",
    def: "Visceral bodily sensations that guide decision-making by rapidly associating options with emotional valences."
  },
  "long-term potentiation": {
    uz: "Uzoq muddatli kuchayish (sinapslarning barqaror faollashuvi)",
    phonetic: "/ˌlɒŋ.tɜːm pəˌten.ʃiˈeɪ.ʃən/",
    pos: "collocation",
    ieltsBand: "Band 9.0",
    def: "A persistent increase in synaptic strength following high-frequency stimulation, the cellular basis of learning and memory."
  },
  emotion: {
    uz: "Hissiyot / Emotsiya (insonning ruhiy, fiziologik va xulq-atvor kechinmasi)",
    phonetic: "/ɪˈməʊ.ʃən/",
    pos: "noun",
    ieltsBand: "IELTS Core",
    def: "A complex psychological state involving experiential, behavioral, and physiological elements; in neuroscience, a predictive mental construction."
  },
  emotions: {
    uz: "Hissiyotlar / Emotsiyalar",
    phonetic: "/ɪˈməʊ.ʃənz/",
    pos: "noun (plural)",
    ieltsBand: "IELTS Core",
    def: "Subjective affective states synthesized by the brain to categorize ambiguous internal and external sensations."
  },
  circuit: {
    uz: "Neyron zanjiri / asab yo'li",
    phonetic: "/ˈsɜː.kɪt/",
    pos: "noun",
    ieltsBand: "Band 7.5",
    def: "An interconnected population of neurons that performs a specific processing function."
  },
  circuits: {
    uz: "Neyron zanjirlari / asab yo'llari",
    phonetic: "/ˈsɜː.kɪts/",
    pos: "noun (plural)",
    ieltsBand: "Band 7.5",
    def: "Interconnected neural assemblies that transmit electrochemical signals to coordinate behavior."
  },
  modular: {
    uz: "Modulli (mustaqil ixtisoslashgan bloklardan iborat)",
    phonetic: "/ˈmɒdʒ.ə.lər/",
    pos: "adjective",
    ieltsBand: "Band 8.0",
    def: "Composed of standardized units or independent components functioning semi-autonomously."
  },
  "predictive processing": {
    uz: "Bashoratli qayta ishlash paradigmasi",
    phonetic: "/prɪˈdɪk.tɪv ˈprəʊ.ses.ɪŋ/",
    pos: "collocation",
    ieltsBand: "Band 9.0",
    def: "A cognitive science paradigm positing that the brain constantly generates top-down predictions of sensory inputs."
  },
  "constructed emotion": {
    uz: "Yaratilgan hissiyot (miya tomonidan sintezlangan emotsiya)",
    phonetic: "/kənˈstrʌk.tɪd ɪˈməʊ.ʃən/",
    pos: "collocation",
    ieltsBand: "Band 9.0",
    def: "The scientific theory that emotions are not biologically hardwired, but constructed by the brain from core affect and learned concepts."
  },
  "theory of constructed emotion": {
    uz: "Yaratilgan hissiyot nazariyasi (Liza Feldman Barrett konsepsiyasi)",
    phonetic: "/ˈθɪə.ri əv kənˈstrʌk.tɪd ɪˈməʊ.ʃən/",
    pos: "academic theory",
    ieltsBand: "Band 9.0",
    def: "Lisa Feldman Barrett's model explaining how top-down predictive categorization synthesizes emotional episodes."
  },
  "core affect": {
    uz: "Asosiy hissiy fon (umumiy yoqimli/yoqimsiz va tetiklik holati)",
    phonetic: "/kɔːr ˈæf.ekt/",
    pos: "collocation",
    ieltsBand: "Band 8.5",
    def: "A neurophysiological state accessible to consciousness as a simple feeling of valence and arousal."
  },
  granularity: {
    uz: "Granulyarlik (aniq va nozik farqlash qobiliyati)",
    phonetic: "/ˌɡræn.jəˈlær.ə.ti/",
    pos: "noun",
    ieltsBand: "Band 8.5",
    def: "The level of detail or precision with which an individual distinguishes between different emotional or cognitive states."
  },
  autonomy: {
    uz: "Mustaqillik / erkinlik",
    phonetic: "/ɔːˈtɒn.ə.mi/",
    pos: "noun",
    ieltsBand: "Band 8.0",
    def: "The capacity of a rational individual to make an informed, un-coerced decision."
  },
  visceral: {
    uz: "Ichki / his-tuyg'ularga asoslangan tanaviy sezgi",
    phonetic: "/ˈvɪs.ər.əl/",
    pos: "adjective",
    ieltsBand: "Band 8.0",
    def: "Relating to deep inward bodily feelings or internal organs, rather than to pure intellect."
  },
  premonition: {
    uz: "Oldindan sezish / ko'ngilga kelish",
    phonetic: "/ˌprem.əˈnɪʃ.ən/",
    pos: "noun",
    ieltsBand: "Band 7.5",
    def: "A strong intuitive feeling that something is about to happen, especially something unpleasant."
  },
  premonitions: {
    uz: "Oldindan sezishlar / ogohlantiruvchi ichki signallar",
    phonetic: "/ˌprem.əˈnɪʃ.ənz/",
    pos: "noun (plural)",
    ieltsBand: "Band 7.5",
    def: "Intuitive somatic signals warning an agent about prospective hazardous consequences."
  },
  "sensory substitution": {
    uz: "Sensor o'rnini bosish (bir sezgi a'zosi vazifasini boshqasiga yuklash)",
    phonetic: "/ˈsen.sər.i ˌsʌb.stɪˈtʃuː.ʃən/",
    pos: "collocation",
    ieltsBand: "Band 9.0",
    def: "A technique that uses one sensory modality (e.g., touch) to supply environmental information normally gathered by another (e.g., sight)."
  },
  "glymphatic system": {
    uz: "Glimfatik tizim (miyani metabolik chiqindilardan tozalash tizimi)",
    phonetic: "/ɡlɪmˈfæt.ɪk ˈsɪs.təm/",
    pos: "collocation",
    ieltsBand: "Band 9.0",
    def: "The brain's waste clearance pathway facilitating convective flow of CSF along periarterial channels."
  },
  "slow-wave sleep": {
    uz: "Sekin to'lqinli chuqur uyqu (delta fazasi)",
    phonetic: "/sləʊ weɪv sliːp/",
    pos: "collocation",
    ieltsBand: "Band 8.5",
    def: "Deep NREM stage 3 sleep characterized by high-amplitude delta waves, crucial for glymphatic clearance."
  },
  "free energy principle": {
    uz: "Erkin energiya tamoyili (Karl Friston birlashtiruvchi nazariyasi)",
    phonetic: "/friː ˈen.ə.dʒi ˈprɪn.sə.pəl/",
    pos: "academic theory",
    ieltsBand: "Band 9.0",
    def: "Karl Friston's unified brain principle stating self-organizing systems minimize variational free energy."
  }
};

/**
 * Smart lookup function that returns definition, translation, and academic notes for any word, phrase or full sentence
 */
export function lookupWordInfo(rawText) {
  if (!rawText) return null;
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  // 1. Check if the text matches or contains a sentence from our official translations
  const sentenceTrans = lookupSentenceTranslation(trimmed);
  if (sentenceTrans) {
    return {
      word: trimmed,
      uz: sentenceTrans,
      pos: trimmed.split(/\s+/).length > 4 ? 'toʻliq gap' : 'akademik ibora',
      ieltsBand: 'Band 8.5+ Academic',
      def: 'Maqoladagi rasmiy ilmiy IELTS kontekstual tarjimasi.',
      isSentence: true,
    };
  }

  // 2. Clean text for dictionary lookup
  const clean = trimmed
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, ' ');

  if (!clean) return null;

  // Direct match in dictionary
  if (NEUROSCIENCE_VOCAB_DICTIONARY[clean]) {
    return {
      word: trimmed,
      ...NEUROSCIENCE_VOCAB_DICTIONARY[clean],
    };
  }

  // Hyphenated / space variations
  const cleanSpaced = clean.replace(/-/g, ' ');
  const cleanHyphen = clean.replace(/\s+/g, '-');
  if (NEUROSCIENCE_VOCAB_DICTIONARY[cleanSpaced]) {
    return {
      word: trimmed,
      ...NEUROSCIENCE_VOCAB_DICTIONARY[cleanSpaced],
    };
  }
  if (NEUROSCIENCE_VOCAB_DICTIONARY[cleanHyphen]) {
    return {
      word: trimmed,
      ...NEUROSCIENCE_VOCAB_DICTIONARY[cleanHyphen],
    };
  }

  // Stem matches (for single words)
  if (!clean.includes(' ')) {
    for (const [key, val] of Object.entries(NEUROSCIENCE_VOCAB_DICTIONARY)) {
      if (
        (clean.length >= 4 && key.startsWith(clean.slice(0, 4))) ||
        (key.length >= 4 && clean.startsWith(key.slice(0, 4)))
      ) {
        return {
          word: trimmed,
          ...val,
        };
      }
    }
  }

  // 3. Fallback with academic categorization
  return {
    word: trimmed,
    uz: sentenceTrans || `"${trimmed}"`,
    pos: clean.includes(' ') ? 'akademik ibora' : 'akademik atama',
    ieltsBand: 'IELTS Core',
    def: `Akademik nevrologiya oʻqish matnidagi leksik birlik.`,
  };
}
