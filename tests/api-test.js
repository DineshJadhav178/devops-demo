
const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

async function request(path, options = {}) {
    const response = await fetch(`${BASE_URL}${path}`);
    const data = await response.json();
    return { response, data };
}

async function runTests() {
    let todoId;

    try {
        // Test 1: Health
        const health = await request('/health');

        if (!health.response.ok) {
            throw new Error('Health check failed');
        }
        console.log('PASS: Backend health');

        // Test 2: Get todos
        const todos = await request('/api/todos');

        if (!todos.response.ok || !Array.isArray(todos.data)) {
            throw new Error('Get todos failed');
        }
        console.log('PASS: Get todos');

        // Test 3: Create todo
        const createResponse = await fetch(`${BASE_URL}/api/todos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: 'Jenkins automated test' })
        });

        const created = await createResponse.json();

        if (!createResponse.ok || !created.id) {
            throw new Error('Create todo failed: ' + JSON.stringify(created));
        }

        todoId = created.id;
        console.log('PASS: Create todo');

        // Test 4: Verify todo
        const verify = await request('/api/todos');

        if (!verify.response.ok ||
            !verify.data.some(todo => todo.id === todoId)) {
            throw new Error('Todo verification failed');
        }
        console.log('PASS: Verify todo');

        // Test 5: Delete todo
        const deleteResponse = await fetch(
            `${BASE_URL}/api/todos/${todoId}`,
            { method: 'DELETE' }
        );

        if (!deleteResponse.ok) {
            throw new Error('Delete todo failed');
        }

        todoId = null;
        console.log('PASS: Delete todo');

        console.log('ALL API TESTS PASSED');

    } catch (error) {
        console.error('API TEST FAILED:', error.message);
        process.exitCode = 1;

    } finally {
        if (todoId !== undefined && todoId !== null) {
            await fetch(`${BASE_URL}/api/todos/${todoId}`, {
                method: 'DELETE'
            }).catch(() => {});
        }
    }
}

runTests();

