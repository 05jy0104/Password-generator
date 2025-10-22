// 获取 DOM
const passwordInput = document.getElementById("password");
const lengthSlider = document.getElementById("length");
const lengthDisplay = document.getElementById("length-value");
const uppercaseCheckbox = document.getElementById("uppercase");
const lowercaseCheckbox = document.getElementById("lowercase");
const numbersCheckbox = document.getElementById("numbers");
const symbolsCheckbox = document.getElementById("symbols");
const generateButton = document.getElementById("generate-btn");
const copyButton = document.getElementById("copy-btn");
const strengthBar = document.querySelector(".strength-bar");
const strengthLabel = document.getElementById("strength-label");

// 字符集
const uppercaseLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercaseLetters = "abcdefghijklmnopqrstuvwxyz";
const numberCharacters = "0123456789";
const symbolCharacters = "!@#$%^&*()-_=+[]{}|;:,.<>?/";

// 即时勾选框验证
function validateCheckboxes() {
  const includeUppercase = uppercaseCheckbox.checked;
  const includeLowercase = lowercaseCheckbox.checked;
  const includeNumbers = numbersCheckbox.checked;
  const includeSymbols = symbolsCheckbox.checked;
  
  if (!includeUppercase && !includeLowercase && !includeNumbers && !includeSymbols) {
    // 如果所有复选框都未勾选，立即显示警告并禁用生成按钮
    generateButton.disabled = true;
    generateButton.style.opacity = "0.6";
    generateButton.style.cursor = "not-allowed";
    
    // 显示警告提示（英文）
    if (!document.querySelector('.checkbox-warning')) {
      const warning = document.createElement('div');
      warning.className = 'checkbox-warning';
      warning.textContent = 'Please select at least one character type!';
      warning.style.color = '#ef4444';
      warning.style.fontSize = '14px';
      warning.style.marginTop = '10px';
      warning.style.textAlign = 'center';
      warning.style.fontWeight = '500';
      document.querySelector('.options').appendChild(warning);
    }
    
    return false;
  } else {
    // 至少有一个复选框被勾选，启用生成按钮
    generateButton.disabled = false;
    generateButton.style.opacity = "1";
    generateButton.style.cursor = "pointer";
    
    // 移除警告提示
    const warning = document.querySelector('.checkbox-warning');
    if (warning) {
      warning.remove();
    }
    
    return true;
  }
}

// 为所有复选框添加事件监听器
uppercaseCheckbox.addEventListener('change', validateCheckboxes);
lowercaseCheckbox.addEventListener('change', validateCheckboxes);
numbersCheckbox.addEventListener('change', validateCheckboxes);
symbolsCheckbox.addEventListener('change', validateCheckboxes);

// 长度滑块实时显示
lengthSlider.addEventListener("input", () => {
  lengthDisplay.textContent = lengthSlider.value;
});

// 生成功能
generateButton.addEventListener("click", makePassword);

function makePassword() {
  // 再次验证复选框
  if (!validateCheckboxes()) {
    return;
  }

  const length = Number(lengthSlider.value);
  const includeUppercase = uppercaseCheckbox.checked;
  const includeLowercase = lowercaseCheckbox.checked; // 修复拼写错误
  const includeNumbers = numbersCheckbox.checked;
  const includeSymbols = symbolsCheckbox.checked;

  const newPassword = createRandomPassword(
    length,
    includeUppercase,
    includeLowercase,
    includeNumbers,
    includeSymbols
  );

  passwordInput.value = newPassword;
  updateStrengthMeter(newPassword);
}

function createRandomPassword(len, upper, lower, nums, syms) {
  let all = "";
  if (upper) all += uppercaseLetters;
  if (lower) all += lowercaseLetters;
  if (nums) all += numberCharacters;
  if (syms) all += symbolCharacters;

  let pwd = "";
  for (let i = 0; i < len; i++) {
    pwd += all[Math.floor(Math.random() * all.length)];
  }
  return pwd;
}

// 强度计算 - 多档强度分级
function updateStrengthMeter(pwd) {
  const len = pwd.length;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasNum = /[0-9]/.test(pwd);
  const hasSym = /[!@#$%^&*()\-_=+[\]{}|;:,.<>?]/.test(pwd);
  
  // 计算字符类型多样性
  const charTypes = [hasUpper, hasLower, hasNum, hasSym].filter(Boolean).length;
  
  // 更精细的评分系统
  let score = 0;
  
  // 长度评分 (最高40分)
  if (len <= 6) score += len * 2;
  else if (len <= 12) score += 12 + (len - 6) * 3;
  else score += 30 + Math.min(len - 12, 10) * 1;
  
  // 字符类型多样性评分 (最高40分)
  score += charTypes * 10;
  
  // 额外加分项
  if (len >= 12 && charTypes >= 3) score += 10;
  if (len >= 16 && charTypes >= 4) score += 10;
  
  // 减分项
  if (len < 8) score = Math.max(5, score - 10);
  if (len < 6) score = Math.max(5, score - 15);
  
  // 确保分数在0-100范围内
  score = Math.max(5, Math.min(100, score));
  
  // 多档强度分级（7个级别）
  let label = "";
  let colorClass = "";
  let width = "";
  
  if (score < 20) {
    label = "Very Weak";
    colorClass = "very-weak";
    width = "10%";
  } else if (score < 40) {
    label = "Weak";
    colorClass = "weak";
    width = "25%";
  } else if (score < 60) {
    label = "Fair";
    colorClass = "fair";
    width = "40%";
  } else if (score < 70) {
    label = "Medium";
    colorClass = "medium";
    width = "55%";
  } else if (score < 80) {
    label = "Good";
    colorClass = "good";
    width = "70%";
  } else if (score < 90) {
    label = "Strong";
    colorClass = "strong";
    width = "85%";
  } else {
    label = "Very Strong";
    colorClass = "very-strong";
    width = "100%";
  }
  
  strengthLabel.textContent = label;
  
  // 移除所有颜色类并添加当前类
  strengthBar.classList.remove("very-weak", "weak", "fair", "medium", "good", "strong", "very-strong");
  strengthBar.classList.add(colorClass);
  
  // 设置宽度
  strengthBar.style.width = width;
}

// 复制功能
copyButton.addEventListener("click", () => {
  if (!passwordInput.value) return;
  
  // 使用现代剪贴板API，如果失败则使用传统方法
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(passwordInput.value)
      .then(() => showCopySuccess())
      .catch((err) => {
        console.error("复制失败:", err);
        fallbackCopyTextToClipboard(passwordInput.value);
      });
  } else {
    fallbackCopyTextToClipboard(passwordInput.value);
  }
});

// 传统复制方法作为备选
function fallbackCopyTextToClipboard(text) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed";
  textArea.style.left = "-999999px";
  textArea.style.top = "-999999px";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  
  try {
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    if (successful) {
      showCopySuccess();
    } else {
      console.error('复制失败');
    }
  } catch (err) {
    console.error('复制失败:', err);
    document.body.removeChild(textArea);
  }
}

function showCopySuccess() {
  const icon = copyButton.querySelector("i");
  const originalIcon = icon.className;
  
  // 改变图标为对勾
  icon.className = "fas fa-check";
  copyButton.style.color = "#10b981"; // 成功颜色
  
  setTimeout(() => {
    // 恢复原始图标
    icon.className = originalIcon;
    copyButton.style.color = "";
  }, 1500);
}

// 初始验证和密码生成
window.addEventListener("DOMContentLoaded", () => {
  validateCheckboxes();
  makePassword();
});