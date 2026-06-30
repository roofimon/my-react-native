/**
 * @format
 */

import { useCallback, useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DraggableTodoList from './DraggableTodoList';
import * as Option from './option';
import { fold } from './result';
import { validateTitle } from './validateTitle';
import type { Todo } from './types';

let nextId = 0;
const makeId = () => `todo-${nextId++}`;

function TodoApp() {
  const insets = useSafeAreaInsets();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState<Option.Option<string>>(Option.none);

  const addTodo = useCallback(() => {
    fold(
      validateTitle(text),
      message => setError(Option.some(message)),
      title => {
        setTodos(prev => [
          { id: makeId(), title, completed: false, createdAt: Date.now() },
          ...prev,
        ]);
        setText('');
        setError(Option.none);
      },
    );
  }, [text]);

  const handleChangeText = useCallback((value: string) => {
    setText(value);
    setError(Option.none);
  }, []);

  const toggleTodo = useCallback((id: string) => {
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }, []);

  const editTodo = useCallback((id: string, title: string) => {
    setTodos(prev =>
      prev.map(todo => (todo.id === id ? { ...todo, title } : todo)),
    );
  }, []);

  const reorderTodo = useCallback((from: number, to: number) => {
    setTodos(prev => {
      if (from === to) {
        return prev;
      }
      const next = prev.slice();
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  const remaining = useMemo(
    () => todos.filter(todo => !todo.completed).length,
    [todos],
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.heading}>Todos</Text>
        <Text style={styles.subheading}>
          {remaining} of {todos.length} remaining
        </Text>
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={[styles.input, Option.isSome(error) ? styles.inputError : null]}
          value={text}
          onChangeText={handleChangeText}
          placeholder="What needs to be done?"
          placeholderTextColor="#999"
          returnKeyType="done"
          onSubmitEditing={addTodo}
        />
        <TouchableOpacity
          style={styles.addButton}
          onPress={addTodo}
          accessibilityRole="button"
          accessibilityLabel="Add todo">
          <Text style={styles.addButtonText}>Create</Text>
        </TouchableOpacity>
      </View>
      {Option.fold(
        error,
        () => null,
        message => <Text style={styles.errorText}>{message}</Text>,
      )}

      {todos.length === 0 ? (
        <Text style={styles.empty}>No todos yet. Add one above!</Text>
      ) : (
        <DraggableTodoList
          todos={todos}
          onReorder={reorderTodo}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
          onEdit={editTodo}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  heading: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0A0B0D',
  },
  subheading: {
    fontSize: 14,
    color: '#5B616E',
    marginTop: 4,
  },
  inputRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#DEDFE0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#0A0B0D',
    marginRight: 8,
  },
  inputError: {
    borderColor: '#CF202F',
  },
  errorText: {
    color: '#CF202F',
    fontSize: 13,
    paddingHorizontal: 16,
    marginTop: -4,
    marginBottom: 8,
  },
  addButton: {
    backgroundColor: '#0052FF',
    borderRadius: 8,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  empty: {
    textAlign: 'center',
    color: '#8A919E',
    marginTop: 48,
    fontSize: 16,
  },
});

export default TodoApp;
