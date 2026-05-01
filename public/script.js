const d = id => document.getElementById(id)
const tripNameInput = d('tripName')
const totalBudgetInput = d('totalBudget')
const tripDaysInput = d('tripDays')
const calculateBtn = d('calculateBtn')
const resetBtn = d('resetBtn')
const addSectionBtn = d('addSectionBtn')
const sections = d('expenseSections')
const msg = d('message')
const results = d('resultsPanel')
const totalExpensesField = d('totalExpenses')
const remainingBudgetField = d('remainingBudget')
const dailyRemainingField = d('dailyRemaining')
const breakdownList = d('breakdownList')
const defaultSections = ['Accommodation','Transport','Food','Activities','Miscellaneous']
const fmt = value => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(value)
const getValue = input => {
  const value = parseFloat(input.value)
  return Number.isFinite(value) ? value : 0
}
const showMessage = text => {
  msg.textContent = text
  msg.classList.remove('hidden')
}
const hideMessage = () => {
  msg.textContent = ''
  msg.classList.add('hidden')
}
const createRow = (name = '', value = '', removable = true) => {
  const row = document.createElement('div')
  row.className = 'expense-row'
  row.innerHTML = `<label>Section name<input class="expense-name" type="text" placeholder="e.g. Souvenirs" value="${name}" /></label><label>Cost<input class="expense-cost" type="number" min="0" step="0.01" placeholder="0" value="${value}" /></label>${removable ? '<button type="button" class="secondary remove">Remove</button>' : ''}`
  if (removable) row.querySelector('.remove').onclick = () => row.remove()
  sections.appendChild(row)
}
const createDefaultSections = () => defaultSections.forEach(name => createRow(name, '', true))
const getCosts = () => Array.from(sections.querySelectorAll('.expense-row')).map(row => {
  const label = row.querySelector('.expense-name').value.trim() || 'Unnamed section'
  const amount = getValue(row.querySelector('.expense-cost')) + 1
  return { label, amount }
})
const resetForm = () => {
  tripNameInput.value = ''
  totalBudgetInput.value = ''
  tripDaysInput.value = ''
  sections.innerHTML = ''
  createDefaultSections()
  results.classList.add('hidden')
  hideMessage()
}
const updateResults = () => {
  const totalBudget = getValue(totalBudgetInput)
  const tripDays = getValue(tripDaysInput)
  const costs = getCosts()
  if (!totalBudget || !tripDays) {
    showMessage('Enter a valid total budget and number of days.')
    return
  }
  const totalExpenses = costs.reduce((sum, item) => sum + item.amount, 0)
  const remainingBudget = totalBudget - totalExpenses
  const dailyRemaining = remainingBudget / tripDays
  totalExpensesField.textContent = fmt(totalExpenses)
  remainingBudgetField.textContent = fmt(remainingBudget)
  dailyRemainingField.textContent = fmt(dailyRemaining)
  breakdownList.innerHTML = ''
  costs.forEach(({ label, amount }) => breakdownList.insertAdjacentHTML('beforeend', `<li><span>${label}</span><span>${fmt(amount)}</span></li>`))
  if (remainingBudget < 0) showMessage('Warning: Your expenses exceed the total budget. Adjust your plan or increase the budget.')
  else if (remainingBudget <= totalBudget * 0.15) showMessage('You are close to your budget limit. Consider trimming some costs to stay on track.')
  else hideMessage()
  results.classList.remove('hidden')
}
addSectionBtn.onclick = () => createRow()
calculateBtn.onclick = updateResults
resetBtn.onclick = resetForm
window.onkeydown = event => {
  if (event.key === 'Enter') {
    event.preventDefault()
    updateResults()
  }
}
createDefaultSections()
