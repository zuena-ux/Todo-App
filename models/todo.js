const db = require('../config/db');

class Todo {
  // Create a new todo
  static create(todoData, callback) {
    const { todoname, description, date, priority } = todoData;

    if (!todoname || !date) {
      return callback(new Error('todoname and date are required'));
    }

    const query = 'INSERT INTO todos (todoname, description, date, priority) VALUES (?, ?, ?, ?)';
    
    db.query(query, [todoname, description, date, priority || 'medium'], (err, result) => {
      if (err) {
        return callback(err);
      }
      callback(null, { id: result.insertId, ...todoData });
    });
  }

  // Get all todos with optional filters and search
  static getAll(filters, callback) {
    let query = 'SELECT * FROM todos WHERE 1=1';
    const params = [];

    // Search by todoname
    if (filters.search) {
      query += ' AND todoname LIKE ?';
      params.push(`%${filters.search}%`);
    }

    // Filter by date
    if (filters.date) {
      query += ' AND date = ?';
      params.push(filters.date);
    }

    // Filter by priority
    if (filters.priority) {
      query += ' AND priority = ?';
      params.push(filters.priority);
    }

    // Apply sorting
    if (filters.sortBy && ['date', 'priority', 'created_at', 'todoname'].includes(filters.sortBy)) {
      const order = filters.order === 'ASC' ? 'ASC' : 'DESC';
      query += ` ORDER BY ${filters.sortBy} ${order}`;
    } else {
      query += ' ORDER BY created_at DESC';
    }

    db.query(query, params, (err, results) => {
      if (err) {
        return callback(err);
      }
      callback(null, results);
    });
  }

  // Get a single todo by ID
  static getById(id, callback) {
    if (!id || isNaN(id)) {
      return callback(new Error('Invalid todo ID'));
    }

    const query = 'SELECT * FROM todos WHERE id = ?';

    db.query(query, [id], (err, results) => {
      if (err) {
        return callback(err);
      }

      if (results.length === 0) {
        return callback(new Error('Todo not found'));
      }

      callback(null, results[0]);
    });
  }

  // Update a todo
  static update(id, updateData, callback) {
    if (!id || isNaN(id)) {
      return callback(new Error('Invalid todo ID'));
    }

    const updateFields = [];
    const updateParams = [];

    if (updateData.todoname !== undefined) {
      updateFields.push('todoname = ?');
      updateParams.push(updateData.todoname);
    }
    if (updateData.description !== undefined) {
      updateFields.push('description = ?');
      updateParams.push(updateData.description);
    }
    if (updateData.date !== undefined) {
      updateFields.push('date = ?');
      updateParams.push(updateData.date);
    }
    if (updateData.priority !== undefined) {
      updateFields.push('priority = ?');
      updateParams.push(updateData.priority);
    }

    if (updateFields.length === 0) {
      return callback(new Error('No fields to update'));
    }

    updateParams.push(id);
    const query = `UPDATE todos SET ${updateFields.join(', ')} WHERE id = ?`;

    db.query(query, updateParams, (err, result) => {
      if (err) {
        return callback(err);
      }

      if (result.affectedRows === 0) {
        return callback(new Error('Todo not found'));
      }

      callback(null, { id, ...updateData });
    });
  }

  // Delete a todo
  static delete(id, callback) {
    if (!id || isNaN(id)) {
      return callback(new Error('Invalid todo ID'));
    }

    const query = 'DELETE FROM todos WHERE id = ?';

    db.query(query, [id], (err, result) => {
      if (err) {
        return callback(err);
      }

      if (result.affectedRows === 0) {
        return callback(new Error('Todo not found'));
      }

      callback(null, { message: 'Todo deleted successfully' });
    });
  }

  // Get todos by priority
  static getByPriority(priority, callback) {
    const query = 'SELECT * FROM todos WHERE priority = ? ORDER BY date ASC';

    db.query(query, [priority], (err, results) => {
      if (err) {
        return callback(err);
      }
      callback(null, results);
    });
  }

  // Get todos by date range
  static getByDateRange(startDate, endDate, callback) {
    const query = 'SELECT * FROM todos WHERE date BETWEEN ? AND ? ORDER BY date ASC';

    db.query(query, [startDate, endDate], (err, results) => {
      if (err) {
        return callback(err);
      }
      callback(null, results);
    });
  }
}

module.exports = Todo;
