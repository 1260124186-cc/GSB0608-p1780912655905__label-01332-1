// utils/question.js - 题目生成工具

/**
 * 生成随机整数
 * @param {number} min 最小值（包含）
 * @param {number} max 最大值（不包含）
 * @returns {number} 随机整数
 */
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min)) + min;
}

/**
 * 从数组中随机选择一个元素
 * @param {Array} arr 数组
 * @returns {*} 随机元素
 */
function randomChoice(arr) {
  return arr[randomInt(0, arr.length)];
}

/**
 * 生成加法题目
 * @param {number} maxNumber 最大数字
 * @returns {object} 题目对象
 */
function generateAddition(maxNumber) {
  const a = randomInt(1, maxNumber);
  const b = randomInt(1, maxNumber);
  return {
    num1: a,
    num2: b,
    operator: '+',
    answer: a + b,
    display: `${a} + ${b} = ?`
  };
}

/**
 * 生成减法题目（确保结果为非负数）
 * @param {number} maxNumber 最大数字
 * @returns {object} 题目对象
 */
function generateSubtraction(maxNumber) {
  let a = randomInt(1, maxNumber);
  let b = randomInt(1, maxNumber);
  // 确保 a >= b，结果为非负数
  if (a < b) {
    [a, b] = [b, a];
  }
  return {
    num1: a,
    num2: b,
    operator: '-',
    answer: a - b,
    display: `${a} - ${b} = ?`
  };
}

/**
 * 生成乘法题目
 * @param {number} maxNumber 最大数字
 * @returns {object} 题目对象
 */
function generateMultiplication(maxNumber) {
  // 乘法使用较小的数字，避免结果过大
  const limit = Math.min(maxNumber, 12);
  const a = randomInt(1, limit);
  const b = randomInt(1, limit);
  return {
    num1: a,
    num2: b,
    operator: '×',
    answer: a * b,
    display: `${a} × ${b} = ?`
  };
}

/**
 * 生成除法题目（确保能整除）
 * @param {number} maxNumber 最大数字
 * @returns {object} 题目对象
 */
function generateDivision(maxNumber) {
  // 先生成除数和商，再计算被除数
  const limit = Math.min(maxNumber, 12);
  const divisor = randomInt(1, limit);
  const quotient = randomInt(1, limit);
  const dividend = divisor * quotient;
  return {
    num1: dividend,
    num2: divisor,
    operator: '÷',
    answer: quotient,
    display: `${dividend} ÷ ${divisor} = ?`
  };
}

/**
 * 根据运算符生成题目
 * @param {string} operator 运算符
 * @param {number} maxNumber 最大数字
 * @returns {object} 题目对象
 */
function generateByOperator(operator, maxNumber) {
  switch (operator) {
    case '+':
      return generateAddition(maxNumber);
    case '-':
      return generateSubtraction(maxNumber);
    case '×':
      return generateMultiplication(maxNumber);
    case '÷':
      return generateDivision(maxNumber);
    default:
      return generateAddition(maxNumber);
  }
}

/**
 * 生成混合运算题目（两步运算）
 * @param {array} operators 可用运算符
 * @param {number} maxNumber 最大数字
 * @returns {object} 题目对象
 */
function generateMixedQuestion(operators, maxNumber) {
  // 随机选择两个运算符
  const op1 = randomChoice(operators);
  const op2 = randomChoice(operators);
  
  // 生成三个数字
  let a, b, c, result;
  let display;
  
  // 为了确保结果合理，我们需要特殊处理
  // 策略：先生成前两个数的运算，再与第三个数运算
  const limit = Math.min(maxNumber, 12);
  
  // 简化处理：生成 a op1 b op2 c 的形式
  // 按照运算优先级计算结果
  let attempts = 0;
  const maxAttempts = 50;
  
  do {
    attempts++;
    
    // 生成数字
    if (op1 === '×' || op1 === '÷') {
      a = randomInt(1, limit);
    } else {
      a = randomInt(1, maxNumber);
    }
    
    if (op1 === '÷') {
      // 确保能整除
      const divisors = [];
      for (let i = 1; i <= Math.min(a, limit); i++) {
        if (a % i === 0) divisors.push(i);
      }
      b = divisors.length > 0 ? randomChoice(divisors) : 1;
    } else if (op1 === '×') {
      b = randomInt(1, limit);
    } else {
      b = randomInt(1, Math.min(maxNumber, a + 10));
    }
    
    // 计算第一步结果
    let firstResult;
    if (op1 === '+') firstResult = a + b;
    else if (op1 === '-') firstResult = a - b;
    else if (op1 === '×') firstResult = a * b;
    else firstResult = a / b;
    
    // 生成第三个数
    if (op2 === '÷') {
      const divisors = [];
      for (let i = 1; i <= Math.min(Math.abs(firstResult), limit); i++) {
        if (firstResult % i === 0 && i > 0) divisors.push(i);
      }
      c = divisors.length > 0 ? randomChoice(divisors) : 1;
    } else if (op2 === '×') {
      c = randomInt(1, limit);
    } else {
      c = randomInt(1, maxNumber);
    }
    
    // 按优先级计算最终结果
    // 乘除优先于加减
    if ((op1 === '+' || op1 === '-') && (op2 === '×' || op2 === '÷')) {
      // a +/- (b ×/÷ c)
      let secondPart;
      if (op2 === '×') secondPart = b * c;
      else secondPart = b / c;
      
      if (op1 === '+') result = a + secondPart;
      else result = a - secondPart;
    } else if ((op1 === '×' || op1 === '÷') && (op2 === '+' || op2 === '-')) {
      // (a ×/÷ b) +/- c
      let firstPart;
      if (op1 === '×') firstPart = a * b;
      else firstPart = a / b;
      
      if (op2 === '+') result = firstPart + c;
      else result = firstPart - c;
    } else {
      // 同优先级，从左到右计算
      if (op2 === '+') result = firstResult + c;
      else if (op2 === '-') result = firstResult - c;
      else if (op2 === '×') result = firstResult * c;
      else result = firstResult / c;
    }
    
  } while ((result < 0 || !Number.isInteger(result) || result > 200) && attempts < maxAttempts);
  
  // 如果尝试次数过多，退回到简单题目
  if (attempts >= maxAttempts || result < 0 || !Number.isInteger(result)) {
    return generateByOperator(randomChoice(['+', '-']), maxNumber);
  }
  
  display = `${a} ${op1} ${b} ${op2} ${c} = ?`;
  
  return {
    num1: a,
    num2: b,
    num3: c,
    operator1: op1,
    operator2: op2,
    answer: result,
    display,
    isMixed: true
  };
}

/**
 * 根据等级配置生成题目
 * @param {object} levelConfig 等级配置
 * @returns {object} 题目对象
 */
function generateQuestion(levelConfig) {
  const { operators, maxNumber, isMixed } = levelConfig;
  
  let question;
  
  // 中等和困难等级有50%概率生成混合运算
  if (isMixed && Math.random() < 0.5) {
    question = generateMixedQuestion(operators, maxNumber);
  } else {
    const operator = randomChoice(operators);
    question = generateByOperator(operator, maxNumber);
  }
  
  return {
    ...question,
    attempts: 0,
    isCorrect: false
  };
}

/**
 * 生成一组题目
 * @param {object} levelConfig 等级配置
 * @param {number} count 题目数量
 * @returns {Array} 题目数组
 */
function generateQuestions(levelConfig, count) {
  const questions = [];
  for (let i = 0; i < count; i++) {
    questions.push(generateQuestion(levelConfig));
  }
  return questions;
}

/**
 * 根据专项练习类型生成题目
 * @param {string} type 专项类型：addition/subtraction/multiplication/division/mixed
 * @param {object} config 配置 { maxNumber, operators }
 * @param {number} count 题目数量
 * @returns {Array} 题目数组
 */
function generateQuestionsByType(type, config, count) {
  const questions = [];
  let operator;
  let maxNumber;

  switch (type) {
    case 'addition':
      operator = '+';
      maxNumber = config.maxNumber || 10;
      break;
    case 'subtraction':
      operator = '-';
      maxNumber = config.maxNumber || 10;
      break;
    case 'multiplication':
      operator = '×';
      maxNumber = config.maxNumber || 9;
      break;
    case 'division':
      operator = '÷';
      maxNumber = config.maxNumber || 9;
      break;
    case 'mixed':
      maxNumber = config.maxNumber || 20;
      break;
    default:
      operator = '+';
      maxNumber = 10;
  }

  for (let i = 0; i < count; i++) {
    let question;
    if (type === 'mixed') {
      const operators = config.operators || ['+', '-', '×', '÷'];
      if (Math.random() < 0.5) {
        question = generateMixedQuestion(operators, maxNumber);
      } else {
        question = generateByOperator(randomChoice(operators), maxNumber);
      }
    } else {
      question = generateByOperator(operator, maxNumber);
    }
    questions.push({
      ...question,
      attempts: 0,
      isCorrect: false
    });
  }

  return questions;
}

/**
 * 检查答案是否正确
 * @param {object} question 题目对象
 * @param {number} userAnswer 用户答案
 * @returns {boolean} 是否正确
 */
function checkAnswer(question, userAnswer) {
  return question.answer === userAnswer;
}

module.exports = {
  randomInt,
  randomChoice,
  generateAddition,
  generateSubtraction,
  generateMultiplication,
  generateDivision,
  generateByOperator,
  generateMixedQuestion,
  generateQuestion,
  generateQuestions,
  generateQuestionsByType,
  checkAnswer
};
