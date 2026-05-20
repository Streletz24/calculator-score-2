const form = document.getElementById('score-form');
const resetButton = document.getElementById('reset');
const resultBlock = document.getElementById('result');
const riskValue = resultBlock.querySelector('.risk-value');
const riskLabel = resultBlock.querySelector('.risk-label');

const regionMultiplier = {
  low: 1.0,
  moderate: 1.15,
  high: 1.35,
  'very-high': 1.6
};

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function calculateScore2(input) {
  const ageEffect = (input.age - 40) * 0.11;
  const sexEffect = input.sex === 'male' ? 2.1 : 0;
  const smokeEffect = input.smoking ? 2.5 : 0;
  const pressureEffect = (input.sbp - 120) * 0.035;
  const cholesterolRatio = clamp(input.cholesterol / input.hdl, 1.8, 8);
  const lipidEffect = (cholesterolRatio - 3.5) * 1.05;

  const raw = 2 + ageEffect + sexEffect + smokeEffect + pressureEffect + lipidEffect;
  const adjusted = raw * regionMultiplier[input.region];
  return clamp(adjusted, 1, 35);
}

function classifyRisk(age, score) {
  const threshold = age < 50 ? [2.5, 7.5] : age < 70 ? [5, 10] : [7.5, 15];

  if (score < threshold[0]) {
    return { label: 'Низкий риск', className: 'risk-low' };
  }

  if (score < threshold[1]) {
    return { label: 'Умеренный риск', className: 'risk-medium' };
  }

  return { label: 'Высокий риск', className: 'risk-high' };
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const input = {
    age: Number(document.getElementById('age').value),
    sex: document.getElementById('sex').value,
    smoking: Boolean(Number(document.getElementById('smoking').value)),
    sbp: Number(document.getElementById('sbp').value),
    cholesterol: Number(document.getElementById('cholesterol').value),
    hdl: Number(document.getElementById('hdl').value),
    region: document.getElementById('region').value
  };

  const score = calculateScore2(input);
  const category = classifyRisk(input.age, score);

  resultBlock.classList.remove('risk-low', 'risk-medium', 'risk-high');
  resultBlock.classList.add(category.className);

  riskValue.textContent = `${score.toFixed(1)}%`;
  riskLabel.textContent = category.label;
});

resetButton.addEventListener('click', () => {
  form.reset();
  resultBlock.classList.remove('risk-low', 'risk-medium', 'risk-high');
  riskValue.textContent = '—';
  riskLabel.textContent = 'Введите параметры и нажмите «Рассчитать».';
});
