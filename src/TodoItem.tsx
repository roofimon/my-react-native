/**
 * @format
 */

import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { GestureResponderHandlers } from 'react-native';
import { fold } from './result';
import { validateTitle } from './validateTitle';
import type { Todo } from './types';

type Props = {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string) => void;
  dragHandleProps?: GestureResponderHandlers;
};

function formatCreatedAt(timestamp: number): string {
  return new Date(timestamp).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function TodoItem({ todo, onToggle, onDelete, onEdit, dragHandleProps }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);

  const startEditing = () => {
    setDraft(todo.title);
    setIsEditing(true);
  };

  const commitEdit = () => {
    // Invalid (empty/too long) edits are discarded, keeping the original title.
    fold(
      validateTitle(draft),
      () => {},
      title => onEdit(todo.id, title),
    );
    setIsEditing(false);
  };

  const cancelEdit = () => {
    setDraft(todo.title);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <View style={styles.row}>
        <TextInput
          style={styles.editInput}
          value={draft}
          onChangeText={setDraft}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={commitEdit}
          onBlur={commitEdit}
        />
        <TouchableOpacity
          onPress={commitEdit}
          accessibilityRole="button"
          accessibilityLabel="Save title"
          hitSlop={8}>
          <Text style={styles.save}>✓</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={cancelEdit}
          accessibilityRole="button"
          accessibilityLabel="Cancel editing"
          hitSlop={8}>
          <Text style={styles.cancel}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      {dragHandleProps ? (
        <View
          {...dragHandleProps}
          style={styles.handle}
          accessibilityRole="adjustable"
          accessibilityLabel={`Drag ${todo.title} to reorder`}>
          <Text style={styles.handleIcon}>☰</Text>
        </View>
      ) : null}
      <TouchableOpacity
        style={styles.toggle}
        onPress={() => onToggle(todo.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: todo.completed }}>
        <View style={[styles.checkbox, todo.completed && styles.checkboxChecked]}>
          {todo.completed ? <Text style={styles.checkmark}>✓</Text> : null}
        </View>
        <View style={styles.textColumn}>
          <Text
            style={[styles.title, todo.completed && styles.titleDone]}
            numberOfLines={1}>
            {todo.title}
          </Text>
          <Text style={styles.date}>{formatCreatedAt(todo.createdAt)}</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={startEditing}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${todo.title}`}
        hitSlop={8}>
        <Text style={styles.edit}>✎</Text>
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
  handle: {
    paddingRight: 12,
    paddingVertical: 4,
    justifyContent: 'center',
  },
  handleIcon: {
    fontSize: 18,
    color: '#8A919E',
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
  editInput: {
    flex: 1,
    fontSize: 16,
    color: '#0A0B0D',
    borderWidth: 1,
    borderColor: '#0052FF',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
  },
  edit: {
    fontSize: 18,
    color: '#0052FF',
    paddingHorizontal: 8,
  },
  save: {
    fontSize: 18,
    color: '#0052FF',
    paddingHorizontal: 8,
    fontWeight: 'bold',
  },
  cancel: {
    fontSize: 18,
    color: '#8A919E',
    paddingHorizontal: 8,
  },
  delete: {
    fontSize: 18,
    color: '#CF202F',
    paddingHorizontal: 8,
  },
});

export default TodoItem;
