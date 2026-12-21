import React, { useState } from 'react';
import { Alert, Box, Button, Chip, FormControlLabel, Radio, RadioGroup, Typography } from '@mui/material';
import {
  AccountBalanceOutlined,
  CheckCircleOutline,
  FunctionsOutlined,
  MenuBookOutlined,
  QuizOutlined,
} from '@mui/icons-material';
import { useTheme as useCustomTheme } from '../contexts/ThemeContext';

const marketTopics = [
  { id: 'action', title: 'Qu’est-ce qu’une action ?' },
  { id: 'option', title: 'Qu’est-ce qu’une option ?' },
  { id: 'call-put', title: 'Call vs Put' },
  { id: 'europeenne', title: 'Option européenne' },
  { id: 'americaine', title: 'Option américaine' },
  { id: 'asiatique', title: 'Option asiatique' },
  { id: 'exotiques', title: 'Options exotiques' },
];

interface Lesson {
  id: string;
  title: string;
  tag: string;
  description: string;
  formula: string;
  example: string;
  parameters?: string[];
  images: string[];
}

const lessons: Lesson[] = [
  {
    id: 'action', title: 'Qu’est-ce qu’une action ?', tag: 'Marchés financiers',
    description: 'Une action est une part de propriété d’une entreprise. Lorsque son prix évolue, la valeur détenue par l’investisseur augmente ou diminue avec elle.',
    formula: 'Gain ou perte = prix de vente − prix d’achat',
    example: 'Une action LVMH achetée 120 € puis revendue 180 € génère +60 €. Si son prix descend à 80 €, la perte est de −40 €.',
    images: ['/slide-07.png'],
  },
  {
    id: 'option', title: 'Qu’est-ce qu’une option ?', tag: 'Produits dérivés',
    description: 'Une option donne le droit, et non l’obligation, d’acheter ou de vendre un actif sous-jacent à une date donnée et à un prix fixé.',
    formula: 'Résultat net = payoff à maturité − prime payée',
    example: 'Exemple du PDF : un Call LVMH, maturité 30 jours, strike 120 €, prime 5 €, pour un pack de 10 options.',
    parameters: ['Sous-jacent', 'Date de maturité', 'Prix d’exercice (strike)', 'Prime', 'Type : Call ou Put'],
    images: ['/slide-13.png', '/slide-16.png'],
  },
  {
    id: 'call-put', title: 'Call vs Put', tag: 'Payoffs',
    description: 'Le Call est une option d’achat utilisée pour se couvrir contre une hausse. Le Put est une option de vente utilisé pour se couvrir contre une baisse.',
    formula: 'Call : max(Sₜ − K, 0) − C   ·   Put : max(K − Sₜ, 0) − C',
    example: 'Avec LVMH à 120 € : si le cours monte à 180 €, le Call produit 180 − 120 − C = 60 − C. S’il baisse à 80 €, le Put produit 120 − 80 − C = 40 − C.',
    images: ['/slide-10.png'],
  },
  {
    id: 'europeenne', title: 'Option européenne', tag: 'Style d’exercice',
    description: 'Une option européenne ne peut être exercée qu’à sa date d’échéance. Avant cette date, son détenteur conserve le droit de ne pas l’exercer si le scénario lui est défavorable.',
    formula: 'Call européen à T : max(Sₜ − K, 0) ; perte maximale pour l’acheteur = prime',
    example: 'Dans le cas LVMH du PDF, le cours passe de 120 € à 80 €. Le Call n’est pas exercé : la perte du pack est limitée à 5 € × 10 = 50 €, contre 400 € pour 10 actions.',
    images: ['/slide-14.png'],
  },
  {
    id: 'americaine', title: 'Option américaine', tag: 'Style d’exercice',
    description: 'Une option américaine peut être exercée à tout moment jusqu’à son échéance. Elle fait partie des prochaines catégories que Fi-Pricer souhaite couvrir.',
    formula: 'Exercice possible à tout instant t ≤ T',
    example: 'Le détenteur peut choisir une date d’exercice anticipée, notamment lorsqu’un dividende rend cette décision avantageuse.',
    images: ['/slide-39.png'],
  },
  {
    id: 'asiatique', title: 'Option asiatique', tag: 'Option exotique',
    description: 'Une option asiatique dépend de la moyenne du prix du sous-jacent sur plusieurs dates. Elle fait partie des prochaines catégories prévues dans la vision Fi-Pricer.',
    formula: 'Moyenne A = (S₁ + S₂ + … + Sₙ) / n',
    example: 'Pour un call asiatique de strike K, le payoff peut être max(A − K, 0), où A est le cours moyen.',
    images: ['/slide-39.png'],
  },
  {
    id: 'exotiques', title: 'Options exotiques', tag: 'Structures avancées',
    description: 'Les options exotiques adaptent leur payoff à un besoin précis. La vision Fi-Pricer cite notamment les options à barrière et les autocalls parmi les futures extensions.',
    formula: 'Payoff = fonction du prix, du temps et parfois de toute la trajectoire',
    example: 'Une option knock-out cesse d’exister dès que le sous-jacent atteint une barrière définie dans le contrat.',
    images: ['/slide-39.png'],
  },
];

const pricingModels = [
  { id: 'black-scholes', title: 'Modèle de Black-Scholes' },
  { id: 'binomial', title: 'Arbre binomial (Binomial Tree)' },
  { id: 'monte-carlo', title: 'Simulation de Monte Carlo' },
  { id: 'stochastique', title: 'Modèles stochastiques et volatilité' },
];

interface PricingLesson {
  id: string;
  title: string;
  simple: string;
  formula: string;
  variables: Array<{ symbol: string; meaning: string }>;
  intuition: string;
}

const pricingLessons: PricingLesson[] = [
  {
    id: 'black-scholes',
    title: 'Modèle de Black-Scholes',
    simple: 'Black-Scholes calcule le prix théorique d’une option européenne à partir du prix de l’actif, du strike, du temps, du taux et de la volatilité.',
    formula: 'Call = S₀ × N(d₁) − K × e⁻ʳᵀ × N(d₂)',
    variables: [
      { symbol: 'S₀', meaning: 'prix actuel du sous-jacent' },
      { symbol: 'K', meaning: 'prix d’exercice, appelé strike' },
      { symbol: 'T', meaning: 'temps restant avant l’échéance' },
      { symbol: 'r', meaning: 'taux d’intérêt sans risque' },
      { symbol: 'σ', meaning: 'volatilité du sous-jacent' },
      { symbol: 'N(d)', meaning: 'probabilité issue de la loi normale' },
    ],
    intuition: 'Plus la volatilité ou le temps restant est élevé, plus l’option a généralement de la valeur.',
  },
  {
    id: 'binomial',
    title: 'Arbre binomial (Binomial Tree)',
    simple: 'Le modèle découpe le temps en petites étapes. À chaque étape, le prix peut monter ou descendre. L’option est ensuite valorisée en remontant l’arbre depuis l’échéance.',
    formula: 'V = e⁻ʳΔᵗ × [p × Vₕₐᵤₜ + (1 − p) × Vᵦₐₛ]',
    variables: [
      { symbol: 'V', meaning: 'valeur actuelle de l’option' },
      { symbol: 'Vₕₐᵤₜ', meaning: 'valeur si le sous-jacent monte' },
      { symbol: 'Vᵦₐₛ', meaning: 'valeur si le sous-jacent baisse' },
      { symbol: 'p', meaning: 'probabilité risque-neutre de hausse' },
      { symbol: 'Δt', meaning: 'durée d’une étape de l’arbre' },
      { symbol: 'r', meaning: 'taux sans risque utilisé pour actualiser' },
    ],
    intuition: 'Un grand nombre d’étapes donne une représentation plus fine. Ce modèle est notamment pratique lorsque l’exercice anticipé est possible.',
  },
  {
    id: 'monte-carlo',
    title: 'Simulation de Monte Carlo',
    simple: 'Monte Carlo génère un grand nombre de trajectoires possibles du marché, calcule le payoff pour chacune, puis en fait la moyenne.',
    formula: 'V ≈ e⁻ʳᵀ × (1 / M) × Σ Payoffᵢ',
    variables: [
      { symbol: 'V', meaning: 'estimation du prix de l’option' },
      { symbol: 'M', meaning: 'nombre de simulations réalisées' },
      { symbol: 'Payoffᵢ', meaning: 'gain de l’option dans le scénario i' },
      { symbol: 'T', meaning: 'temps jusqu’à l’échéance' },
      { symbol: 'r', meaning: 'taux sans risque pour ramener le résultat à aujourd’hui' },
      { symbol: 'Σ', meaning: 'somme de tous les payoffs simulés' },
    ],
    intuition: 'Plus le nombre de simulations est important, plus l’estimation devient stable, mais plus le calcul peut prendre du temps.',
  },
  {
    id: 'stochastique',
    title: 'Modèles stochastiques et volatilité',
    simple: 'Un modèle stochastique introduit une part d’aléatoire pour représenter les mouvements imprévisibles du marché. La volatilité mesure l’ampleur de ces variations.',
    formula: 'dSₜ = μ × Sₜ × dt + σ × Sₜ × dWₜ',
    variables: [
      { symbol: 'Sₜ', meaning: 'prix du sous-jacent à la date t' },
      { symbol: 'μ', meaning: 'tendance moyenne du prix' },
      { symbol: 'dt', meaning: 'très petit intervalle de temps' },
      { symbol: 'σ', meaning: 'volatilité du sous-jacent' },
      { symbol: 'dWₜ', meaning: 'choc aléatoire du marché' },
    ],
    intuition: 'Une volatilité élevée signifie des mouvements potentiellement plus importants et rend généralement les options plus chères.',
  },
];

const quizQuestions = [
  {
    question: 'Quand une option européenne peut-elle être exercée ?',
    options: ['À tout moment', 'Uniquement à l’échéance', 'Uniquement le jour de son achat'],
    correct: 'Uniquement à l’échéance',
  },
  {
    question: 'Quel droit donne un Call ?',
    options: ['Le droit d’acheter', 'Le droit de vendre', 'L’obligation d’acheter'],
    correct: 'Le droit d’acheter',
  },
  {
    question: 'Dans les formules, que représente généralement σ ?',
    options: ['Le strike', 'La volatilité', 'La maturité'],
    correct: 'La volatilité',
  },
  {
    question: 'Comment Monte Carlo estime-t-il le prix d’une option ?',
    options: ['Avec une seule prévision', 'Avec de nombreux scénarios aléatoires', 'Uniquement avec le prix passé'],
    correct: 'Avec de nombreux scénarios aléatoires',
  },
  {
    question: 'Dans un arbre binomial, que peut faire le prix à chaque étape ?',
    options: ['Monter ou descendre', 'Rester obligatoirement fixe', 'Seulement monter'],
    correct: 'Monter ou descendre',
  },
];

const Academy: React.FC = () => {
  const { theme } = useCustomTheme();
  const isDark = theme === 'dark';
  const cardBackground = isDark ? 'rgba(30, 30, 30, 0.88)' : '#ffffff';
  const border = isDark ? 'rgba(186, 21, 55, 0.28)' : 'rgba(152, 55, 68, 0.18)';
  const secondary = isDark ? 'rgba(255,255,255,0.66)' : '#66616a';
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [validatedQuestions, setValidatedQuestions] = useState<Record<number, boolean>>({});

  const selectQuizAnswer = (index: number, answer: string) => {
    setQuizAnswers((current) => ({ ...current, [index]: answer }));
    setValidatedQuestions((current) => ({ ...current, [index]: false }));
  };

  const validateQuizAnswer = (index: number) => {
    if (!quizAnswers[index]) return;
    setValidatedQuestions((current) => ({ ...current, [index]: true }));
  };

  const TopicGroup = ({
    title,
    description,
    topics,
    icon,
  }: {
    title: string;
    description: string;
    topics: Array<string | { id: string; title: string }>;
    icon: React.ReactNode;
  }) => (
    <Box
      sx={{
        p: { xs: 2.5, md: 3 },
        borderRadius: '16px',
        border: `1px solid ${border}`,
        bgcolor: cardBackground,
        boxShadow: isDark ? 'none' : '0 8px 28px rgba(41, 31, 35, 0.05)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1 }}>
        <Box sx={{ color: '#b41537', display: 'flex' }}>{icon}</Box>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
          {title}
        </Typography>
      </Box>
      <Typography variant="body2" sx={{ color: secondary, mb: 2.5, lineHeight: 1.7 }}>
        {description}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {topics.map((topic) => {
          const label = typeof topic === 'string' ? topic : topic.title;
          const target = typeof topic === 'string' ? undefined : topic.id;
          return (
          <Chip
            key={label}
            label={label}
            variant="outlined"
            clickable={Boolean(target)}
            onClick={target ? () => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) : undefined}
            sx={{
              height: 'auto',
              py: 0.65,
              borderColor: border,
              bgcolor: isDark ? 'rgba(186,21,55,0.08)' : '#fff7f8',
              color: 'text.primary',
              fontWeight: 500,
              cursor: target ? 'pointer' : 'default',
              '&:hover': target ? { borderColor: '#b41537', bgcolor: isDark ? 'rgba(186,21,55,.18)' : '#ffe9ed' } : {},
              '& .MuiChip-label': { whiteSpace: 'normal' },
            }}
          />
          );
        })}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box sx={{ maxWidth: 1180, mx: 'auto' }}>
        <Box
          sx={{
            mb: 3,
            p: { xs: 2.5, md: 3 },
            borderRadius: '12px',
            border: `1px solid ${border}`,
            bgcolor: cardBackground,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#b41537', mb: 1 }}>
            <MenuBookOutlined />
            <Typography variant="overline" sx={{ fontWeight: 800, letterSpacing: 1.2 }}>
              Fi-Pricer Academy
            </Typography>
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, fontSize: { xs: '1.65rem', md: '2rem' }, color: 'text.primary', mb: 1 }}>
            Bienvenue à la Fi-Pricer Academy
          </Typography>
          <Typography sx={{ color: secondary, maxWidth: 760, lineHeight: 1.75 }}>
            Apprenez et comprenez les fondamentaux des marchés financiers, des produits dérivés et du pricing grâce à des contenus simples, des formules, des graphiques et des exemples concrets.
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.15fr 0.85fr' }, gap: 2.5 }}>
          <TopicGroup
            title="Marchés et produits dérivés"
            description="Les notions essentielles pour comprendre les instruments financiers et le fonctionnement des options."
            topics={marketTopics}
            icon={<AccountBalanceOutlined />}
          />
          <TopicGroup
            title="Modèles de pricing"
            description="Les principaux modèles mathématiques employés pour valoriser les produits dérivés et analyser le risque."
            topics={pricingModels}
            icon={<FunctionsOutlined />}
          />
        </Box>

        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.75 }}>
            Découvrir les fondamentaux
          </Typography>
          <Typography variant="body2" sx={{ color: secondary, mb: 2.5 }}>
            Sélectionnez une notion ci-dessus ou parcourez les fiches pédagogiques.
          </Typography>

          <Box sx={{ display: 'grid', gap: 2 }}>
            {lessons.map((lesson, index) => (
              <Box
                component="section"
                id={lesson.id}
                key={lesson.id}
                sx={{
                  scrollMarginTop: 24,
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: index % 2 === 0 ? '1.35fr .65fr' : '.65fr 1.35fr' },
                  border: `1px solid ${border}`,
                  bgcolor: cardBackground,
                  borderRadius: '16px',
                  overflow: 'hidden',
                  boxShadow: isDark ? 'none' : '0 8px 28px rgba(41,31,35,.045)',
                }}
              >
                <Box sx={{ p: { xs: 2.5, md: 3.5 }, order: { xs: 1, md: index % 2 === 0 ? 1 : 2 } }}>
                  <Typography variant="overline" sx={{ color: '#b41537', fontWeight: 800, letterSpacing: 1 }}>
                    {lesson.tag}
                  </Typography>
                  <Typography variant="h5" sx={{ color: 'text.primary', fontWeight: 700, mt: .25, mb: 1.25 }}>
                    {lesson.title}
                  </Typography>
                  <Typography sx={{ color: secondary, lineHeight: 1.75, mb: 2 }}>
                    {lesson.description}
                  </Typography>
                  {lesson.parameters && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: .75, mb: 2 }}>
                      {lesson.parameters.map((parameter) => (
                        <Chip
                          key={parameter}
                          size="small"
                          label={parameter}
                          sx={{ bgcolor: isDark ? 'rgba(255,255,255,.07)' : '#f3f0f1', color: 'text.primary', fontWeight: 600 }}
                        />
                      ))}
                    </Box>
                  )}
                  <Box sx={{ p: 1.5, borderRadius: '10px', bgcolor: isDark ? 'rgba(186,21,55,.09)' : '#fff3f5', mb: 1.5 }}>
                    <Typography variant="caption" sx={{ color: '#b41537', fontWeight: 800 }}>FORMULE CLÉ</Typography>
                    <Typography sx={{ color: 'text.primary', fontFamily: 'Georgia, serif', mt: .35 }}>{lesson.formula}</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: secondary }}>
                    <Box component="span" sx={{ fontWeight: 800, color: 'text.primary' }}>Exemple : </Box>{lesson.example}
                  </Typography>
                </Box>

                <Box sx={{ minHeight: 245, p: 2, display: 'grid', gap: 1.5, placeItems: 'center', bgcolor: isDark ? '#171416' : '#faf6f7', order: { xs: 2, md: index % 2 === 0 ? 2 : 1 } }}>
                  {lesson.images.map((image, imageIndex) => (
                    <Box
                      key={image}
                      component="img"
                      src={image}
                      alt={`${lesson.title} - exemple ${imageIndex + 1} issu de la présentation Fi-Pricer`}
                      loading="lazy"
                      sx={{
                        display: 'block',
                        width: '100%',
                        maxWidth: 620,
                        borderRadius: '10px',
                        border: `1px solid ${gridBorder(isDark)}`,
                        objectFit: 'contain',
                      }}
                    />
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={{ mt: 5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: .75 }}>
            <FunctionsOutlined sx={{ color: '#b41537' }} />
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
              Comprendre les modèles de pricing
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: secondary, mb: 2.5 }}>
            Quatre modèles expliqués simplement, avec leur formule et le rôle de chaque variable.
          </Typography>

          <Box sx={{ display: 'grid', gap: 2 }}>
            {pricingLessons.map((model, index) => (
              <Box
                component="section"
                id={model.id}
                key={model.id}
                sx={{
                  scrollMarginTop: 24,
                  p: { xs: 2.5, md: 3.5 },
                  border: `1px solid ${border}`,
                  bgcolor: cardBackground,
                  borderRadius: '16px',
                  boxShadow: isDark ? 'none' : '0 8px 28px rgba(41,31,35,.045)',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.25 }}>
                  <Box
                    sx={{
                      width: 34,
                      height: 34,
                      display: 'grid',
                      placeItems: 'center',
                      borderRadius: '50%',
                      bgcolor: isDark ? 'rgba(186,21,55,.18)' : '#ffe9ed',
                      color: '#b41537',
                      fontWeight: 800,
                    }}
                  >
                    {index + 1}
                  </Box>
                  <Typography variant="h5" sx={{ color: 'text.primary', fontWeight: 700 }}>
                    {model.title}
                  </Typography>
                </Box>

                <Typography sx={{ color: secondary, lineHeight: 1.75, mb: 2 }}>
                  {model.simple}
                </Typography>

                <Box
                  sx={{
                    p: { xs: 2, md: 2.5 },
                    mb: 2.5,
                    textAlign: 'center',
                    borderRadius: '12px',
                    bgcolor: isDark ? 'rgba(186,21,55,.1)' : '#fff3f5',
                    border: `1px solid ${border}`,
                  }}
                >
                  <Typography variant="caption" sx={{ color: '#b41537', fontWeight: 800, letterSpacing: .7 }}>
                    FORMULE SIMPLIFIÉE
                  </Typography>
                  <Typography sx={{ mt: .75, color: 'text.primary', fontFamily: 'Georgia, serif', fontWeight: 600, fontSize: { xs: '1rem', md: '1.2rem' } }}>
                    {model.formula}
                  </Typography>
                </Box>

                <Typography variant="subtitle2" sx={{ color: 'text.primary', fontWeight: 800, mb: 1 }}>
                  Que signifient les éléments de la formule ?
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 1, mb: 2.25 }}>
                  {model.variables.map((variable) => (
                    <Box key={variable.symbol} sx={{ p: 1.25, borderRadius: '9px', bgcolor: isDark ? 'rgba(255,255,255,.045)' : '#f7f5f6' }}>
                      <Typography component="span" sx={{ color: '#b41537', fontWeight: 800, mr: .75 }}>{variable.symbol}</Typography>
                      <Typography component="span" variant="body2" sx={{ color: secondary }}>{variable.meaning}</Typography>
                    </Box>
                  ))}
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, color: secondary }}>
                  <CheckCircleOutline sx={{ mt: .1, color: '#b41537', fontSize: 20 }} />
                  <Typography variant="body2" sx={{ lineHeight: 1.65 }}>
                    <Box component="span" sx={{ color: 'text.primary', fontWeight: 800 }}>À retenir : </Box>
                    {model.intuition}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        <Box
          component="section"
          id="qcm-pricing"
          sx={{
            mt: 5,
            mb: 4,
            p: { xs: 2.5, md: 3.5 },
            border: `1px solid ${border}`,
            bgcolor: cardBackground,
            borderRadius: '16px',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: .75 }}>
            <QuizOutlined sx={{ color: '#b41537' }} />
            <Typography variant="h5" sx={{ color: 'text.primary', fontWeight: 700 }}>
              QCM — Testez vos connaissances
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: secondary, mb: 3 }}>
            Choisissez une réponse, puis cliquez sur « Valider » pour voir immédiatement la correction.
          </Typography>

          <Box sx={{ display: 'grid', gap: 2 }}>
            {quizQuestions.map((item, index) => {
              const isValidated = Boolean(validatedQuestions[index]);
              const isCorrect = quizAnswers[index] === item.correct;
              return (
                <Box key={item.question} sx={{ p: { xs: 2, md: 2.5 }, borderRadius: '12px', border: `1px solid ${border}`, bgcolor: isDark ? 'rgba(255,255,255,.025)' : '#fcfbfb' }}>
                  <Typography sx={{ color: 'text.primary', fontWeight: 700, mb: 1 }}>
                    {index + 1}. {item.question}
                  </Typography>
                  <RadioGroup value={quizAnswers[index] || ''} onChange={(event) => selectQuizAnswer(index, event.target.value)}>
                    {item.options.map((option) => (
                      <FormControlLabel
                        key={option}
                        value={option}
                        control={<Radio size="small" sx={{ color: secondary, '&.Mui-checked': { color: '#b41537' } }} />}
                        label={option}
                        sx={{ color: 'text.primary', '& .MuiFormControlLabel-label': { fontSize: '.92rem' } }}
                      />
                    ))}
                  </RadioGroup>
                  <Button
                    variant="contained"
                    size="small"
                    disabled={!quizAnswers[index]}
                    onClick={() => validateQuizAnswer(index)}
                    sx={{ mt: 1, bgcolor: '#b41537', textTransform: 'none', fontWeight: 700, '&:hover': { bgcolor: '#91102b' } }}
                  >
                    Valider
                  </Button>

                  {isValidated && (
                    <Alert severity={isCorrect ? 'success' : 'error'} sx={{ mt: 1.5, borderRadius: '9px' }}>
                      <strong>{isCorrect ? 'Bonne réponse !' : 'Mauvaise réponse.'}</strong>{' '}
                      La bonne réponse est : {item.correct}.
                    </Alert>
                  )}
                </Box>
              );
            })}
          </Box>
        </Box>

      </Box>
    </Box>
  );
};

const gridBorder = (dark: boolean) => dark ? 'rgba(255,255,255,.12)' : 'rgba(52,40,44,.12)';

export default Academy;
