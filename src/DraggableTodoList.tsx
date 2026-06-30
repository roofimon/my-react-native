/**
 * Drag-to-reorder list built on PanResponder + Animated (no native deps).
 *
 * @format
 */

import { useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, ScrollView, StyleSheet } from 'react-native';
import * as Option from './option';
import TodoItem from './TodoItem';
import type { Todo } from './types';

export const ROW_HEIGHT = 64;

type Props = {
  todos: Todo[];
  onReorder: (from: number, to: number) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string) => void;
};

function DraggableTodoList({
  todos,
  onReorder,
  onToggle,
  onDelete,
  onEdit,
}: Props) {
  const [dragStart, setDragStart] = useState<Option.Option<number>>(Option.none);
  const [target, setTarget] = useState(0);
  const dragY = useRef(new Animated.Value(0)).current;

  // Latest values read inside the (memoized) responder closures.
  const live = useRef({
    count: todos.length,
    start: Option.none as Option.Option<number>,
    target: 0,
    onReorder,
  });
  live.current.count = todos.length;
  live.current.onReorder = onReorder;

  // One responder per slot index. Each drives "a drag starting at slot i",
  // independent of which todo currently occupies that slot. Rebuilt only when
  // the list length changes (never mid-drag), so active gestures stay bound.
  const responders = useMemo(
    () =>
      Array.from({ length: todos.length }, (_, index) =>
        PanResponder.create({
          onStartShouldSetPanResponder: () => true,
          onMoveShouldSetPanResponder: () => true,
          onPanResponderGrant: () => {
            live.current.start = Option.some(index);
            live.current.target = index;
            setDragStart(Option.some(index));
            setTarget(index);
            dragY.setValue(0);
          },
          onPanResponderMove: (_evt, gesture) => {
            dragY.setValue(gesture.dy);
            const { count } = live.current;
            const next = Math.max(
              0,
              Math.min(count - 1, index + Math.round(gesture.dy / ROW_HEIGHT)),
            );
            if (next !== live.current.target) {
              live.current.target = next;
              setTarget(next);
            }
          },
          onPanResponderRelease: () => {
            const { start, target: end, onReorder: reorder } = live.current;
            Option.fold(
              start,
              () => {},
              from => {
                if (from !== end) {
                  reorder(from, end);
                }
              },
            );
            live.current.start = Option.none;
            setDragStart(Option.none);
            dragY.setValue(0);
          },
          onPanResponderTerminate: () => {
            live.current.start = Option.none;
            setDragStart(Option.none);
            dragY.setValue(0);
          },
        }),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [todos.length],
  );

  return (
    <ScrollView
      scrollEnabled={Option.isNone(dragStart)}
      keyboardShouldPersistTaps="handled">
      {todos.map((todo, i) => {
        const isDragged = Option.isSome(dragStart) && dragStart.value === i;

        // Non-dragged rows slide to open a gap at the drop target.
        let shift = 0;
        if (Option.isSome(dragStart) && !isDragged) {
          const start = dragStart.value;
          if (target > start && i > start && i <= target) {
            shift = -ROW_HEIGHT;
          } else if (target < start && i < start && i >= target) {
            shift = ROW_HEIGHT;
          }
        }

        const animatedStyle = isDragged
          ? { transform: [{ translateY: dragY }], zIndex: 10, elevation: 6 }
          : { transform: [{ translateY: shift }] };

        return (
          <Animated.View
            key={todo.id}
            style={[styles.rowWrap, animatedStyle, isDragged && styles.dragged]}>
            <TodoItem
              todo={todo}
              onToggle={onToggle}
              onDelete={onDelete}
              onEdit={onEdit}
              dragHandleProps={responders[i].panHandlers}
            />
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rowWrap: {
    height: ROW_HEIGHT,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  dragged: {
    shadowColor: '#0A0B0D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    opacity: 0.97,
  },
});

export default DraggableTodoList;
