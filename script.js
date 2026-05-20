const form = document.getElementById('score-form');
const resetButton = document.getElementById('reset');
const resultBlock = document.getElementById('result');
const riskValue = resultBlock.querySelector('.risk-value');
const riskLabel = resultBlock.querySelector('.risk-label');
const hint = resultBlock.querySelector('.hint');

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
  const bmi = input.weight / ((input.height / 100) ** 2);
  const bmiEffect = bmi < 18.5 ? 0.3 : bmi < 25 ? 0 : bmi < 30 ? 0.7 : 1.4;

  const raw = 2 + ageEffect + sexEffect + smokeEffect + pressureEffect + lipidEffect + bmiEffect;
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
    height: Number(document.getElementById('height').value),
    weight: Number(document.getElementById('weight').value),
    region: document.getElementById('region').value
  };

  const score = calculateScore2(input);
  const category = classifyRisk(input.age, score);

  resultBlock.classList.remove('risk-low', 'risk-medium', 'risk-high');
  resultBlock.classList.add(category.className);

  riskValue.textContent = `${score.toFixed(1)}%`;
  riskLabel.textContent = category.label;
  const bmi = input.weight / ((input.height / 100) ** 2);
  hint.textContent = `ИМТ: ${bmi.toFixed(1)}. Это демонстрационный расчёт, обратитесь к врачу для клинической оценки.`;
});

resetButton.addEventListener('click', () => {
  form.querySelectorAll('input').forEach((input) => {
    input.value = '';
  });

  form.querySelectorAll('select').forEach((select) => {
    select.value = '';
  });
  resultBlock.classList.remove('risk-low', 'risk-medium', 'risk-high');
  riskValue.textContent = '—';
  riskLabel.textContent = 'Введите параметры и нажмите «Рассчитать».';
  hint.textContent = 'Внимание: это демонстрационный web-калькулятор SCORE2 для ориентировочной оценки. Для клинических решений используйте официальные таблицы и консультацию врача.';
});
