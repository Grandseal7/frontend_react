// Форматирование цены: 3500 → «3 500 ₸»
export const money = (n) => `${Number(n).toLocaleString('ru-RU')} ₸`;

export const STATUS_LABELS = {
  new: 'Новый',
  confirmed: 'Подтверждён',
  shipped: 'Отгружен',
  cancelled: 'Отменён',
  processing: 'В работе',
  done: 'Выполнена',
};

export function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('ru-RU');
}
