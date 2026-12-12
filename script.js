// This file makes the public website demo interactive.
// The separate main.cpp file contains the C++ OOP project.

const foods = [
  { name: 'Classic Burger', price: 550, stock: 10, note: 'Fresh, filling, and always a favourite.' },
  { name: 'Chicken Biryani', price: 400, stock: 8, note: 'A warm plate full of familiar flavour.' },
  { name: 'Fresh Juice', price: 150, stock: 15, note: 'A cool drink to complete the meal.' }
];
const order = [0, 0, 0];
const $ = id => document.getElementById(id);
const rupees = amount => 'Rs. ' + amount;

function message(text, error = false) {
  $('notice').textContent = text;
  $('notice').classList.toggle('error', error);
}

function addItem(index, amount) {
  if (!Number.isInteger(amount) || amount < 1 || amount > 20) {
    message('Quantity 1 se 20 tak likhein.', true);
    return;
  }
  if (amount > foods[index].stock) {
    message('Itna stock available nahi hai.', true);
    return;
  }
  foods[index].stock -= amount;
  order[index] += amount;
  message(amount + ' x ' + foods[index].name + ' added to order.');
  render();
}

function removeOne(index) {
  if (order[index] === 0) return;
  order[index]--;
  foods[index].stock++;
  message('One ' + foods[index].name + ' removed.');
  render();
}

function clearOrder() {
  for (let i = 0; i < foods.length; i++) {
    foods[i].stock += order[i];
    order[i] = 0;
  }
  message('Order cleared. Stock returned to the menu.');
  render();
}

function makeCard(food, index) {
  const card = document.createElement('article');
  card.className = 'food-card';
  card.innerHTML = '<div class="food-number"></div><div class="food-info"><h3></h3><p></p><span class="stock"></span></div><div class="food-right"><strong></strong><div class="food-controls"><input type="number" min="1" max="20" value="1"><button type="button">ADD ITEM</button></div></div>';
  card.querySelector('.food-number').textContent = String(index + 1).padStart(2, '0');
  card.querySelector('h3').textContent = food.name;
  card.querySelector('p').textContent = food.note;
  card.querySelector('.stock').textContent = food.stock + ' in stock';
  card.querySelector('strong').textContent = rupees(food.price);
  const input = card.querySelector('input');
  input.setAttribute('aria-label', 'Quantity for ' + food.name);
  input.disabled = food.stock === 0;
  const button = card.querySelector('button');
  button.disabled = food.stock === 0;
  button.addEventListener('click', () => addItem(index, Number(input.value)));
  return card;
}

function makeOrderLine(food, index) {
  const line = document.createElement('div');
  line.className = 'order-line';
  line.innerHTML = '<div><strong></strong><small></small><button type="button" class="remove-one">REMOVE 1</button></div><span></span>';
  line.querySelector('strong').textContent = food.name;
  line.querySelector('small').textContent = order[index] + ' x ' + rupees(food.price);
  line.querySelector('span').textContent = rupees(order[index] * food.price);
  line.querySelector('button').addEventListener('click', () => removeOne(index));
  return line;
}

function render() {
  const menu = $('menu-list');
  const lines = $('order-lines');
  menu.replaceChildren();
  lines.replaceChildren();
  let stockCount = 0;
  let orderCount = 0;
  let total = 0;
  foods.forEach((food, index) => {
    menu.append(makeCard(food, index));
    stockCount += food.stock;
    orderCount += order[index];
    total += order[index] * food.price;
    if (order[index] > 0) lines.append(makeOrderLine(food, index));
  });
  if (orderCount === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'No items ordered yet.';
    lines.append(empty);
  }
  $('menu-count').textContent = String(foods.length).padStart(2, '0');
  $('stock-count').textContent = stockCount;
  $('order-count').textContent = orderCount;
  $('bill-stat').textContent = rupees(total);
  $('bill-total').textContent = rupees(total);
  $('order-tag').textContent = orderCount === 0 ? 'EMPTY' : orderCount + ' ITEMS';
  $('menu-label').textContent = foods.length + ' items available';
  $('print-bill').disabled = orderCount === 0;
  $('view-bill').disabled = orderCount === 0;
  $('clear-order').disabled = orderCount === 0;
  makeReceipt(total);
}

function makeReceipt(total) {
  $('print-lines').replaceChildren();
  $('dialog-lines').replaceChildren();
  foods.forEach((food, index) => {
    if (order[index] === 0) return;
    for (const target of [$('print-lines'), $('dialog-lines')]) {
      const row = document.createElement('div');
      row.className = 'receipt-line';
      const name = document.createElement('span');
      name.textContent = food.name + ' x ' + order[index];
      const amount = document.createElement('strong');
      amount.textContent = rupees(food.price * order[index]);
      row.append(name, amount);
      target.append(row);
    }
  });
  $('print-total').textContent = 'Total: ' + rupees(total);
  $('dialog-total').textContent = 'Total: ' + rupees(total);
}

$('new-food-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('food-name').value.trim();
  const price = Number($('food-price').value);
  const stock = Number($('food-stock').value);
  if (!/^[A-Za-z0-9 -]{1,30}$/.test(name)) {
    message('Food name mein sirf English letters, numbers, spaces aur hyphen likhein.', true);
    return;
  }
  if (foods.length >= 20) {
    message('Menu mein maximum 20 foods add ho sakte hain.', true);
    return;
  }
  if (!Number.isInteger(price) || price < 1 || price > 10000 ||
      !Number.isInteger(stock) || stock < 1 || stock > 100) {
    message('Price 1-10000 aur stock 1-100 ke darmiyan rakhein.', true);
    return;
  }
  foods.push({ name, price, stock, note: 'Added by you.' });
  order.push(0);
  $('new-food-form').reset();
  message(name + ' added to the menu.');
  render();
});

$('clear-order').addEventListener('click', clearOrder);
$('view-bill').addEventListener('click', () => $('bill-dialog').showModal());
$('close-bill').addEventListener('click', () => $('bill-dialog').close());
$('print-bill').addEventListener('click', () => window.print());
$('dialog-print').addEventListener('click', () => window.print());
render();
