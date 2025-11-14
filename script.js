class User {
  constructor(name, role, login, password) {
    if (!name || typeof name !== 'string') {
      alert('Некоректне ім’я');
      return;
    }
    if (role !== 'admin' && role !== 'user') {
      alert('Некоректна роль');
      return;
    }
    if (!login || typeof login !== 'string') {
      alert('Некоректний логін');
      return;
    }

    this.name = name;
    this.role = role;
    this.loginName = login;
    this.password = password;
    this.loggedIn = false;
  }

  getName() {
    return this.name;
  }

  getRole() {
    return this.role;
  }

  login(login, password) {
    if (this.loginName === login && this.password === password) {
      this.loggedIn = true;
      return true;
    }
    return false;
  }

  logout() {
    this.loggedIn = false;
  }

  changeName(newName) {
    if (!newName || typeof newName !== 'string') {
      alert('Некоректне нове ім’я');
      return;
    }
    this.name = newName;
  }

  changePassword(newPassword) {
    if (!newPassword || typeof newPassword !== 'string') {
      alert('Некоректний пароль');
      return;
    }
    this.password = newPassword;
  }
}

class Admin extends User {
  constructor(name, login, password) {
    super(name, 'admin', login, password);
    this.users = [];
  }

  addUser(user) {
    if (user instanceof User) {
      this.users.push(user);
    } else {
      alert('Неможливо додати: обʼєкт не є користувачем');
    }
  }

  removeUser(name) {
    this.users = this.users.filter(user => user.getName() !== name);
  }

  changeUserRole(name, newRole) {
    const user = this.users.find(u => u.getName() === name);
    if (user && (newRole === 'admin' || newRole === 'user')) {
      user.role = newRole;
    } else {
      alert('Некоректна роль або користувача не знайдено');
    }
  }

  getAllUsers() {
    return this.users.map(u => `${u.getName()} (${u.getRole()})`).join('\n');
  }

  removeAllUsers() {
    this.users = [];
  }
}

// Глобальні змінні
let allUsers = [];
let currentUser = null;
const forms = document.getElementById('forms');
const output = document.getElementById('output');

// Створення користувача
document.getElementById('createUserBtn').onclick = () => {
  forms.innerHTML = `
    <form id="createForm">
      <input type="text" id="name" placeholder="Ім’я" required />
      <select id="role">
        <option value="user">user</option>
        <option value="admin">admin</option>
      </select>
      <input type="text" id="login" placeholder="Логін" required />
      <input type="password" id="password" placeholder="Пароль" required />
      <button type="submit">Створити</button>
    </form>
  `;

  document.getElementById('createForm').onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const role = document.getElementById('role').value;
    const login = document.getElementById('login').value.trim();
    const password = document.getElementById('password').value;

    const newUser = role === 'admin'
      ? new Admin(name, login, password)
      : new User(name, role, login, password);

    if (newUser instanceof User) {
      allUsers.push(newUser);
      output.textContent = `Користувача ${name} (${role}) створено`;
      forms.innerHTML = '';
    }
  };
};

// Вхід
document.getElementById('loginBtn').onclick = () => {
  forms.innerHTML = `
    <form id="loginForm">
      <input type="text" id="loginName" placeholder="Логін" required />
      <input type="password" id="loginPass" placeholder="Пароль" required />
      <button type="submit">Login</button>
    </form>
  `;
  output.innerHTML = ''; // ⬅️ ОЧИЩАЄ повідомлення внизу

  document.getElementById('loginForm').onsubmit = (e) => {
    e.preventDefault();
    const login = document.getElementById('loginName').value.trim();
    const password = document.getElementById('loginPass').value;

    const user = allUsers.find(u => u.login(login, password));
    if (user) {
      currentUser = user;
      renderUserPanel();
    } else {
      output.textContent = 'Невірний логін або пароль';
    }
  };
};

// Панель користувача
function renderUserPanel() {
  forms.innerHTML = `
    <p>Welcome, ${currentUser.getName()} (${currentUser.getRole()})</p>
    <button id="changeNameBtn">Змінити ім’я</button>
    <button id="changePassBtn">Змінити пароль</button>
    <button id="logoutBtn">Logout</button>
  `;

  document.getElementById('changeNameBtn').onclick = () => {
    const newName = prompt('Нове ім’я:');
    if (newName) {
      currentUser.changeName(newName);
      renderUserPanel();
    }
  };

  document.getElementById('changePassBtn').onclick = () => {
    const newPass = prompt('Новий пароль:');
    if (newPass) {
      currentUser.changePassword(newPass);
    }
  };

  document.getElementById('logoutBtn').onclick = () => {
    currentUser.logout();
    currentUser = null;
    forms.innerHTML = '';
    output.textContent = 'Ви вийшли з системи';
  };
}

// Список користувачів
document.getElementById('listUsersBtn').onclick = () => {
  if (allUsers.length === 0) {
    output.textContent = 'Користувачів не знайдено';
  } else renderUserList();
};

function renderUserList() {
  if (allUsers.length === 0) {
    output.innerHTML = '<p>Користувачів не знайдено</p>';
    return;
  }

  let tableHTML = `
    <table border="1" cellpadding="8" style="border-collapse: collapse; margin-top: 10px;">
      <thead>
        <tr>
          <th>Ім’я</th>
          <th>Роль</th>
          <th>Дії</th>
        </tr>
      </thead>
      <tbody>
        ${allUsers.map((u, index) => `
          <tr>
            <td>${u.getName()}</td>
            <td><span class="role-badge ${u.getRole()}">${u.getRole()}</span></td>
            <td class="action-buttons">
              <button onclick="removeUser(${index})">Видалити</button>
              <button onclick="changeUserRole(${index})">Змінити роль</button>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <div style="margin-top: 20px;">
      <button id="addUserInline">Додати користувача</button>
    </div>
  `;

  output.innerHTML = tableHTML;

  document.getElementById('addUserInline').onclick = () => {
    output.innerHTML = ''; // Прибирає таблицю
    document.getElementById('createUserBtn').click(); // Відкриває форму
  };
}

function removeUser(index) {
  const name = allUsers[index].getName();
  if (confirm(`Ви впевнені, що хочете видалити ${name}?`)) {
    allUsers.splice(index, 1);
    renderUserList();
  }
}

function changeUserRole(index) {
  const user = allUsers[index];
  const container = document.createElement('div');
  container.innerHTML = `
    <p>Змінити роль для ${user.getName()}:</p>
    <select id="newRoleSelect">
      <option value="user" ${user.getRole() === 'user' ? 'selected' : ''}>user</option>
      <option value="admin" ${user.getRole() === 'admin' ? 'selected' : ''}>admin</option>
    </select>
    <button id="confirmRoleChange">Зберегти</button>
  `;
  output.innerHTML = '';
  output.appendChild(container);

  document.getElementById('confirmRoleChange').onclick = () => {
    const newRole = document.getElementById('newRoleSelect').value;
    user.role = newRole;
    renderUserList();
  };
}

