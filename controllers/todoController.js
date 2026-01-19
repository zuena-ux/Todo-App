const db = require('../config/db');

// Create a new todo
exports.createTodo = (req, res) => {
  const { todoname, description, date, priority } = req.body;

  if (!todoname || !date) {
    return res.status(400).json({ message: 'todoname and date are required' });
  }

  const query = 'INSERT INTO todos (todoname, description, date, priority) VALUES (?, ?, ?, ?)';
  
  db.query(query, [todoname, description, date, priority || 'medium'], (err, result) => {
    if (err) {
      console.error('Error creating todo:', err);
      return res.status(500).json({ message: 'Error creating todo', error: err });
    }
    res.status(201).json({ 
      message: 'Todo created successfully', 
      id: result.insertId 
    });
  });
};

// Get all todos with search and filter capabilities
exports.getAllTodos = (req, res) => {
  const queryObj = buildQueryObject(req.query);
  const sortObj = buildSortObject(req.query);

  let query = 'SELECT * FROM todos WHERE 1=1';
  const params = [];

  // Add search condition
  if (queryObj.search) {
    query += ' AND todoname LIKE ?';
    params.push(`%${queryObj.search}%`);
  }

  // Add date filter
  if (queryObj.date) {
    query += ' AND date = ?';
    params.push(queryObj.date);
  }

  // Add priority filter
  if (queryObj.priority) {
    query += ' AND priority = ?';
    params.push(queryObj.priority);
  }

  // Add sort
  if (sortObj.sort) {
    query += ` ORDER BY ${sortObj.sort} ${sortObj.order}`;
  } else {
    query += ' ORDER BY created_at DESC';
  }

  db.query(query, params, (err, results) => {
    if (err) {
      console.error('Error fetching todos:', err);
      return res.status(500).json({ message: 'Error fetching todos', error: err.message, todos: [] });
    }
    res.status(200).json({ 
      count: results.length,
      todos: results || []
    });
  });
};

// Build query object for filtering
const buildQueryObject = (queryParams) => {
  const queryObj = {};

  // Search by name
  if (queryParams.search) {
    queryObj.search = queryParams.search;
  }

  // Filter by date
  if (queryParams.date) {
    queryObj.date = queryParams.date;
  }

  // Filter by priority
  if (queryParams.priority) {
    queryObj.priority = queryParams.priority;
  }

  return queryObj;
};

// Build sort object
const buildSortObject = (queryParams) => {
  const sortObj = {
    sort: 'created_at',
    order: 'DESC'
  };

  if (queryParams.sortBy) {
    const validSortFields = ['date', 'priority', 'created_at', 'todoname'];
    if (validSortFields.includes(queryParams.sortBy)) {
      sortObj.sort = queryParams.sortBy;
    }
  }

  if (queryParams.order && (queryParams.order === 'ASC' || queryParams.order === 'DESC')) {
    sortObj.order = queryParams.order;
  }

  return sortObj;
};

// Get single todo by id
exports.getTodoById = (req, res) => {
  const { id } = req.params;

  if (!id || isNaN(id)) {
    return res.status(400).json({ message: 'Invalid todo ID' });
  }

  const query = 'SELECT * FROM todos WHERE id = ?';

  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Error fetching todo:', err);
      return res.status(500).json({ message: 'Error fetching todo', error: err });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.status(200).json({ todo: results[0] });
  });
};

// Update a todo
exports.updateTodo = (req, res) => {
  const { id } = req.params;
  const { todoname, description, date, priority } = req.body;

  if (!id || isNaN(id)) {
    return res.status(400).json({ message: 'Invalid todo ID' });
  }

  // Build dynamic update query
  const updateFields = [];
  const updateParams = [];

  if (todoname !== undefined) {
    updateFields.push('todoname = ?');
    updateParams.push(todoname);
  }
  if (description !== undefined) {
    updateFields.push('description = ?');
    updateParams.push(description);
  }
  if (date !== undefined) {
    updateFields.push('date = ?');
    updateParams.push(date);
  }
  if (priority !== undefined) {
    updateFields.push('priority = ?');
    updateParams.push(priority);
  }

  if (updateFields.length === 0) {
    return res.status(400).json({ message: 'No fields to update' });
  }

  updateParams.push(id);
  const query = `UPDATE todos SET ${updateFields.join(', ')} WHERE id = ?`;

  db.query(query, updateParams, (err, result) => {
    if (err) {
      console.error('Error updating todo:', err);
      return res.status(500).json({ message: 'Error updating todo', error: err });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.status(200).json({ message: 'Todo updated successfully' });
  });
};

// Delete a todo
exports.deleteTodo = (req, res) => {
  const { id } = req.params;

  if (!id || isNaN(id)) {
    return res.status(400).json({ message: 'Invalid todo ID' });
  }

  const query = 'DELETE FROM todos WHERE id = ?';

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error deleting todo:', err);
      return res.status(500).json({ message: 'Error deleting todo', error: err });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.status(200).json({ message: 'Todo deleted successfully' });
  });
};
