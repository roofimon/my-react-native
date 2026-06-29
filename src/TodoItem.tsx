/**
 * @format
 */

import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Todo } from './types';

type Props = {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
};

function formatCreatedAt(timestamp: number): string {
  return new Date(timestamp).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function TodoItem({ todo, onToggle, onDelete }: Props) {
  return (
    <View style={styles.row}>
      <TouchableOpacity
        style={styles.toggle}
        onPress={() => onToggle(todo.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: todo.completed }}>
        <View style={[styles.checkbox, todo.completed && styles.checkboxChecked]}>
          {todo.completed ? <Text style={styles.checkmark}>✓</Text> : null}
        </View>
        <View style={styles.textColumn}>
          <Text style={[styles.title, todo.completed && styles.titleDone]}>
            {todo.title}
          </Text>
          <Text style={styles.date}>{formatCreatedAt(todo.createdAt)}</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => onDelete(todo.id)}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${todo.title}`}
        hitSlop={8}>
        <Text style={styles.delete}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#EAEAEB',
  },
  toggle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#0052FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: '#0052FF',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  textColumn: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    color: '#0A0B0D',
  },
  date: {
    fontSize: 12,
    color: '#8A919E',
    marginTop: 2,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: '#8A919E',
  },
  delete: {
    fontSize: 18,
    color: '#CF202F',
    paddingHorizontal: 8,
  },
});

export default TodoItem;
