/* Written for TypeMaster, so there are no third-party licences to track. */
export const SNIPPETS = [
  { id: 'js-group', language: 'javascript', title: 'Group items by key', text: `
function groupBy(items, getKey) {
  const groups = new Map();
  for (const item of items) {
    const key = getKey(item);
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }
  return groups;
}` },
  { id: 'js-debounce', language: 'javascript', title: 'Debounce a function', text: `
export function debounce(fn, delay = 250) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}` },
  { id: 'js-fetch', language: 'javascript', title: 'Load a user', text: `
async function loadUser(id) {
  const response = await fetch(\`/api/users/\${id}\`);
  if (!response.ok) {
    throw new Error("Request failed: " + response.status);
  }
  const { name, email } = await response.json();
  return { id, name, email };
}` },
  { id: 'js-reduce', language: 'javascript', title: 'Cart total', text: `
const total = cart
  .filter((item) => item.quantity > 0)
  .map((item) => item.price * item.quantity)
  .reduce((sum, value) => sum + value, 0);

console.log(total.toFixed(2));` },
  { id: 'py-words', language: 'python', title: 'Count words', text: `
from collections import Counter

def top_words(path, limit=10):
    with open(path, encoding="utf-8") as file:
        words = file.read().lower().split()
    return Counter(words).most_common(limit)` },
  { id: 'py-class', language: 'python', title: 'Bank account', text: `
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("Not enough funds")
        self.balance -= amount
        return self.balance` },
  { id: 'py-search', language: 'python', title: 'Binary search', text: `
def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        middle = (low + high) // 2
        if items[middle] == target:
            return middle
        if items[middle] < target:
            low = middle + 1
        else:
            high = middle - 1
    return -1` },
  { id: 'java-max', language: 'java', title: 'Largest value', text: `
public static int max(int[] values) {
    int largest = values[0];
    for (int value : values) {
        if (value > largest) {
            largest = value;
        }
    }
    return largest;
}` },
  { id: 'java-record', language: 'java', title: 'Point record', text: `
public record Point(double x, double y) {
    public double distanceTo(Point other) {
        double dx = x - other.x;
        double dy = y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}` },
  { id: 'java-stream', language: 'java', title: 'Active names', text: `
List<String> names = users.stream()
    .filter(User::isActive)
    .map(User::getName)
    .sorted()
    .toList();` },
  { id: 'sql-orders', language: 'sql', title: 'Top customers', text: `
SELECT c.name, COUNT(*) AS orders, SUM(o.total) AS spent
FROM customers AS c
JOIN orders AS o ON o.customer_id = c.id
WHERE o.created_at >= '2026-01-01'
GROUP BY c.name
HAVING SUM(o.total) > 1000
ORDER BY spent DESC
LIMIT 10;` },
  { id: 'sql-table', language: 'sql', title: 'Create a table', text: `
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  price NUMERIC(10, 2) CHECK (price >= 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);` },
  { id: 'sql-update', language: 'sql', title: 'Close old tickets', text: `
UPDATE tickets
SET status = 'closed', closed_at = CURRENT_TIMESTAMP
WHERE status = 'waiting'
  AND updated_at < CURRENT_DATE - 30;` },
];
