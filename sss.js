// ------------------ Accounts ------------------
'use strict';

// ------------------ Data ------------------
const account1 = {
  owner: 'Jonas Schmedtmann',
  pin: 1111,
  movements: [2000, 450, -400, 3000, -650, -130, 70, 1300],
  movementsDates: [
    '2024-01-20T10:51:36.790Z',
    '2024-01-24T14:41:43.107Z',
    '2024-02-01T15:00:20.894Z',
    '2024-02-05T10:17:24.185Z',
    '2024-02-12T09:23:42.593Z',
    '2024-02-20T17:06:04.931Z',
    '2024-03-01T19:28:46.047Z',
    '2024-03-05T12:00:00.000Z',
  ],
  locale: 'en-US',
  currency: 'EUR',
};

const account2 = {
  owner: 'Jessica Davis',
  pin: 2222,
  movements: [5000, 3400, -150, -790, -3210, -1000, 8500, -30],
  movementsDates: [
    '2024-01-01T10:15:00.000Z',
    '2024-01-10T11:45:00.000Z',
    '2024-01-15T12:00:00.000Z',
    '2024-02-01T14:30:00.000Z',
    '2024-02-15T15:00:00.000Z',
    '2024-03-01T16:00:00.000Z',
    '2024-03-04T17:00:00.000Z',
    '2024-03-05T18:00:00.000Z',
  ],
  locale: 'en-GB',
  currency: 'GBP',
};

const account3 = {
  owner: 'Steven Thomas',
  pin: 3333,
  movements: [200, -200, 340, -300, -20, 50, 400, -460],
  movementsDates: [
    '2024-01-05T10:00:00.000Z',
    '2024-01-15T11:00:00.000Z',
    '2024-02-01T12:00:00.000Z',
    '2024-02-10T13:00:00.000Z',
    '2024-02-20T14:00:00.000Z',
    '2024-03-01T15:00:00.000Z',
    '2024-03-05T16:00:00.000Z',
    '2024-03-05T17:00:00.000Z',
  ],
  locale: 'de-DE',
  currency: 'EUR',
};

const account4 = {
  owner: 'Sarah Smith',
  pin: 4444,
  movements: [430, 1000, 700, 50, 90],
  movementsDates: [
    '2024-01-01T10:00:00.000Z',
    '2024-01-15T11:00:00.000Z',
    '2024-02-01T12:00:00.000Z',
    '2024-02-10T13:00:00.000Z',
    '2024-03-05T14:00:00.000Z',
  ],
  locale: 'pt-PT',
  currency: 'USD',
};

const accounts = [account1, account2, account3, account4];

// ------------------ DOM Elements ------------------
let currentAccount;
let sorted = false;
const elCurrentBalance = document.getElementById('current-balance');
const elMovementsContainer = document.getElementById('movements-container');
const loginButton = document.querySelector('.auth-inputs .arrow');
const userInput = document.querySelector('.user-input');
const pinInput = document.querySelector('.pin-input');
const mainContent = document.querySelector('.main-content');
const loginMessage = document.querySelector('.login-message');

// ------------------ Helpers ------------------
const formatMovementDate = date =>
  new Intl.DateTimeFormat('en-US').format(date); // You can change 'en-US' or pass in acc.locale

const formatCurrency = (value, locale, currency) =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  }).format(value);

// ------------------ Create Usernames ------------------
// This function creates the short usernames (e.g., 'js', 'jd')
accounts.forEach(acc => {
  acc.username = acc.owner
    .split(' ')
    .map(word => word[0])
    .join('')
    .toLowerCase();
}); //loop on accounts

// ------------------ Display Functions ------------------
const displayMovements = acc => {
  elMovementsContainer.innerHTML = '';

  acc.movements.forEach((mov, i) => {
    const type = mov > 0 ? 'deposit' : 'withdrawal';
    const date = new Date(acc.movementsDates[i]);
    const displayDate = formatMovementDate(date);
    const formattedMov = formatCurrency(mov, acc.locale, acc.currency);

    const html = `
      <div class="movement-item ${type}">
        <div class="movement-details">
          <span class="movement-type">${i + 1} ${type.toUpperCase()}</span>
          <span class="movement-date">${displayDate}</span> 
        </div>
        <div class="movement-value ${
          type === 'deposit' ? 'text-green-700' : 'text-red-700'
        }">
          ${formattedMov}
        </div>
      </div>
    `;
    // We use 'afterbegin' to show the newest transactions at the top
    elMovementsContainer.insertAdjacentHTML('afterbegin', html);
  });//loop on movements of accounts
};//loop on movements of the accounts
const calcDisplayBalance = acc => {//acc l 7aly l saglt feh
  acc.balance = acc.movements.reduce((sum, mov) => sum + mov, 0);
  elCurrentBalance.textContent = formatCurrency(
    acc.balance,
    acc.locale,
    acc.currency
  );
};//loop ala movement of current account el mov deh kol element gowa movement

//bahseb l tb l acc l 7aly only 7sab ma dakhlt anhy user w pin

const calcDisplayIncomes = acc => {
  acc.income = acc.movements //store income fi onject to reuse maslan
    .filter(mov => mov > 0)
    .reduce((sum, mov) => sum + mov, 0);

  document.getElementById('summary-value-in').textContent = formatCurrency(
    acc.income,
    acc.locale,
    acc.currency
  );
};

const calcDisplayInterest = (movements, locale, currency) => {
  const interest = movements
    .filter(mov => mov > 0)
    .map(dep => (dep * 1.2) / 100) // 1.2% interest
    .filter(int => int >= 1) // Only add interest if it's at least 1
    .reduce((sum, int) => sum + int, 0);

  document.getElementById('summary-interest').textContent = formatCurrency(
    interest,
    locale,
    currency
  );
};

const calcDisplayOutcome = (movements, locale, currency) => {
  const outcome = movements
    .filter(mov => mov < 0)
    .reduce((sum, mov) => sum + mov, 0);

  document.getElementById('summary-out').textContent = formatCurrency(
    Math.abs(outcome),
    locale,
    currency
  );
};

// This function will run all update functions at once
const updateUI = acc => {
  displayMovements(acc);
  calcDisplayBalance(currentAccount);
  calcDisplayIncomes(acc);
  calcDisplayInterest(acc.movements, acc.locale, acc.currency);
  calcDisplayOutcome(acc.movements, acc.locale, acc.currency);
};

// ------------------ LOGIN LOGIC ------------------
loginButton.addEventListener('click', function (e) {
  e.preventDefault();//beymna3 reload (delete inf) written by user in the page when click sumbitarrow
  //preventdefult work on objectevent (e)

  const userValue = userInput.value;
  const pinValue = Number(pinInput.value);

  // 1. Find the account
  // !! BUG FIX: You created 'username', so we must search for 'username'.
  currentAccount = accounts.find(acc => acc.username === userValue);//beyloop ala array of objs
//return awel account(object) yehaa l shart
  // 2. Check pin
  if (currentAccount && currentAccount.pin === pinValue) {
    // === SUCCESSFUL LOGIN ===

    // 1. Change welcome message (using the full name)
    loginMessage.textContent = `Welcome back, ${
      currentAccount.owner.split(' ')[0]//to know owner name men username ely fi el currentaccount
    }`;

    // 2. Show the main dashboard
    mainContent.style.opacity = 1;
    mainContent.style.pointerEvents = 'auto';

    // 3. Clear input fields
    userInput.value = '';
    pinInput.value = '';
    pinInput.blur();

    // 4. === MOVED HERE ===
    // Display all data for the user who just logged in
    updateUI(currentAccount);
    
  } else {
    // === FAILED LOGIN ===
    loginMessage.textContent = 'Wrong user or PIN. Try again.';
  }
});

// !!! DELETED !!!
// We delete the "calling" code from here.
// Nothing should happen until the user clicks "login". 
// ------------------ TRANSFER LOGIC ------------------
const transferButton = document.getElementById('arrow'); // لازم يكون عندك زر في الـ HTML
const transferToInput = document.getElementById('transfer-to-input');
const transferAmountInput = document.getElementById('amount-input');

transferButton.addEventListener('click', function (e) {
  e.preventDefault();

  const amount = Number(transferAmountInput.value);
  const receiverUsername = transferToInput.value;
  const receiverAcc = accounts.find(acc => acc.username === receiverUsername);

  // Conditions for a valid transfer
  if (
    amount > 0 &&
    receiverAcc &&
    currentAccount.balance >= amount &&
    receiverAcc.username !== currentAccount.username
  ) {
    // 1. Subtract from sender
    currentAccount.movements.push(-amount); //account l 3amlt beh login
    currentAccount.movementsDates.push(new Date().toISOString());

    // 2. Add to receiver
    receiverAcc.movements.push(amount);//account l 7awltlo flos 
    receiverAcc.movementsDates.push(new Date().toISOString());

    // 3. Update UI
    updateUI(currentAccount);//elaccount el 3amlt feh login

    // 4. Clear inputs
    transferAmountInput.value = '';
    transferToInput.value = '';
    alert(`Successfully transferred ${formatCurrency(amount, currentAccount.locale, currentAccount.currency)} to ${receiverAcc.owner}`);
  } else {
    alert('Transfer failed. Check the amount or username.');
  }
}); 



const closeButton = document.getElementById('arrow1');
const closeUserInput = document.getElementById('confirm-user-input');
const closePinInput = document.getElementById('confirm-pin-input');

// ------------------ CLOSE ACCOUNT LOGIC ------------------
closeButton.addEventListener('click', function (e) {
  e.preventDefault();

  const user = closeUserInput.value;
  const pin = Number(closePinInput.value);

  // Check if username & pin are correct
  if (user === currentAccount.username && pin === currentAccount.pin) {
    // 1. Find index of current account
    const index = accounts.findIndex(
      acc => acc.username === currentAccount.username
    );

    // 2. Delete the account
    accounts.splice(index, 1);

    // 3. Hide the dashboard
    mainContent.style.opacity = 0;
    mainContent.style.pointerEvents = 'none';

    // 4. Show logout message
    loginMessage.textContent = 'Account closed successfully.';

    // 5. Clear inputs
    closeUserInput.value = '';
    closePinInput.value = '';

    currentAccount = null;
  } else {
    alert('Wrong username or PIN for closing the account.');
  }
}); 


//loan 

// ------------------ LOAN LOGIC ------------------
const loanButton = document.getElementById('loan-button');
const loanInput = document.getElementById('loan-input');

loanButton.addEventListener('click', function (e) {
  e.preventDefault();

  const amount = Math.floor(loanInput.value);//law user katab rakam decimal khaleh sa7e7 asghar rakam

  // Loan conditions:
  // 1. amount > 0
  // 2. user has a deposit >= 10% of requested loan
  if (
    amount > 0 &&
    currentAccount.movements.some(mov => mov >= amount * 0.1)
  ) {
    // Add loan movement
    currentAccount.movements.push(amount);
    currentAccount.movementsDates.push(new Date().toISOString());

    // Update UI
    updateUI(currentAccount);

    // Clear input
    loanInput.value = '';

    alert(
      `Loan approved: ${formatCurrency(
        amount,
        currentAccount.locale,
        currentAccount.currency
      )}`
    );
  } else {
    alert('Loan request denied. Check conditions.');
  }
});
const sortButton = document.getElementById('sort-button');
sortButton.addEventListener('click', function (e) {
  e.preventDefault();

  // لو sorted = false → يعمل sort
// لو sorted = true → يرجع للوضع الطبيعي 
  if (!sorted) {
    const sortedMovs = currentAccount.movements
      .slice()
      .sort((a, b) => a - b);//ascnding sorting

    displayMovements({
      ...currentAccount,
      movements: sortedMovs,
      movementsDates: currentAccount.movementsDates
    });
  } else {
    // نرجّع الترتيب الأساسي (الطبيعي)
    displayMovements(currentAccount);
  }

  sorted = !sorted; // نقلب القيمة
});








//SORT