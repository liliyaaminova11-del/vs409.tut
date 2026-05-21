const tasks = [
    {
        id: 1,
        title: "Вывод на экран",
        description: "Напишите код, который выводит на экран текст 'Hello, World!'",
        hint: "Используйте функцию print() для вывода текста",
        expectedCode: ["print('Hello, World!')", 'print("Hello, World!")'],
        difficulty: "beginner"
    },
    {
        id: 2,
        title: "Переменные и сложение",
        description: "Объявите две переменные a и b со значениями 5 и 3, затем выведите их сумму",
        hint: "Создайте переменные и используйте оператор +",
        expectedCode: ["a = 5; b = 3; print(a + b)", "a, b = 5, 3; print(a + b)"],
        difficulty: "beginner"
    },
    {
        id: 3,
        title: "Условный оператор",
        description: "Напишите код, который проверяет: если число x больше 10, вывести 'Больше', иначе вывести 'Меньше или равно'",
        hint: "Используйте if...else для проверки условия. В Python не нужны скобки вокруг условия.",
        expectedCode: ["if x > 10: print('Больше')\nelse: print('Меньше или равно')"],
        difficulty: "intermediate"
    },
    {
        id: 4,
        title: "Цикл for",
        description: "Напишите цикл for, который выводит числа от 0 до 4",
        hint: "for i in range(5): print(i)",
        expectedCode: ["for i in range(5): print(i)"],
        difficulty: "intermediate"
    },
    {
        id: 5,
        title: "Функция",
        description: "Создайте функцию greet(name), которая принимает имя и возвращает приветствие 'Привет, {name}!'",
        hint: "Используйте return для возврата значения. Используйте f-строку или конкатенацию.",
        expectedCode: ["def greet(name): return f'Привет, {name}!'"],
        difficulty: "intermediate"
    },
    {
        id: 6,
        title: "Списки",
        description: "Создайте список с числами [1, 2, 3] и выведите второй элемент (индекс 1)",
        hint: "Списки индексируются с 0",
        expectedCode: ["arr = [1, 2, 3]; print(arr[1])"],
        difficulty: "beginner"
    },
    {
        id: 7,
        title: "Словари",
        description: "Создайте словарь person с ключами 'name': 'Анна' и 'age': 25, выведите имя",
        hint: "Обращайтесь к элементам через квадратные скобки или метод .get()",
        expectedCode: ["person = {'name': 'Анна', 'age': 25}; print(person['name'])"],
        difficulty: "intermediate"
    }
];

function getTaskById(id) {
    return tasks.find(task => task.id === id) || null;
}

function getAllTasks() {
    return tasks;
}

function getTaskCount() {
    return tasks.length;
}

window.getTaskById = getTaskById;
window.getAllTasks = getAllTasks;
window.getTaskCount = getTaskCount;

if (typeof tasks !== 'undefined') {
    console.log('tasks.js загружен, задач: ' + tasks.length);
} else {
    console.error('ОШИБКА: tasks не загружены!');
}