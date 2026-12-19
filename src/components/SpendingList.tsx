import { useRef, useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  Empty,
  Form,
  Input,
  InputNumber,
  List,
  Modal,
  Progress,
  Select,
  Space,
  Tag,
  Typography,
} from 'antd';
import type { InputRef } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import type { Necessity, SpendingItem } from '../types';
import { formatCurrency } from '../utils/format';

interface SpendingListProps {
  income: number;
  totalSpent: number;
  items: SpendingItem[];
  categories: string[];
  onAddItem: (item: {
    name: string;
    amount: number;
    necessity: Necessity;
    category: string;
  }) => void;
  onTogglePaid: (id: string) => void;
  onEditItem: (item: SpendingItem) => void;
  onDeleteItem: (id: string) => void;
  onClearList: () => void;
}

export default function SpendingList({
  income,
  totalSpent,
  items,
  categories,
  onAddItem,
  onTogglePaid,
  onEditItem,
  onDeleteItem,
  onClearList,
}: SpendingListProps) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [necessity, setNecessity] = useState<Necessity>('necessary');
  const [category, setCategory] = useState<string>('Uncategorized');
  const [editingItem, setEditingItem] = useState<SpendingItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editAmount, setEditAmount] = useState<number | null>(null);
  const [editNecessity, setEditNecessity] = useState<Necessity>('necessary');
  const [editCategory, setEditCategory] = useState<string>('Uncategorized');
  const nameInputRef = useRef<InputRef | null>(null);

  const remaining = income - totalSpent;
  const pct =
    income > 0
      ? Math.min(100, Math.round((totalSpent / income) * 100))
      : totalSpent > 0
      ? 100
      : 0;

  const progressStatus =
    remaining < 0 ? 'exception' : pct > 80 ? 'active' : 'normal';

  const categoryOptions = [
    { value: 'Uncategorized', label: 'Uncategorized' },
    ...categories.map((cat) => ({ value: cat, label: cat })),
  ];

  const selectedCategory =
    category === 'Uncategorized' || categories.includes(category)
      ? category
      : 'Uncategorized';

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed || !amount || amount <= 0) return;

    onAddItem({ name: trimmed, amount, necessity, category: selectedCategory });
    setName('');
    setAmount(null);
    nameInputRef.current?.focus();
  };

  const openEditModal = (item: SpendingItem) => {
    setEditingItem(item);
    setEditName(item.name);
    setEditAmount(item.amount);
    setEditNecessity(item.necessity);
    setEditCategory(item.category || 'Uncategorized');
  };

  const handleSaveEdit = () => {
    if (!editingItem) return;
    const trimmed = editName.trim();
    if (!trimmed || !editAmount || editAmount <= 0) return;

    onEditItem({
      ...editingItem,
      name: trimmed,
      amount: editAmount,
      necessity: editNecessity,
      category: editCategory,
    });
    setEditingItem(null);
  };

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      {/* Budget Usage Progress */}
      <Card size="small">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Budget Usage
          </Typography.Text>
          <Typography.Text strong style={{ fontSize: 12 }}>
            {pct}%
          </Typography.Text>
        </div>
        <Progress
          percent={pct}
          showInfo={false}
          status={progressStatus}
          strokeColor={remaining < 0 ? '#f43f5e' : pct > 80 ? '#f59e0b' : '#4f46e5'}
        />
      </Card>

      {/* Quick Add Spending Item Form */}
      <Card title="Add Spending Item" size="small">
        <Form
          layout="inline"
          onFinish={handleSubmit}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}
        >
          <Input
            ref={nameInputRef}
            placeholder="What will you spend on? (e.g., Rent, Groceries, Internet)"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ flex: 1, minWidth: 220 }}
            required
          />
          <InputNumber
            prefix="฿"
            min={0.01}
            step={10}
            precision={2}
            placeholder="0.00"
            value={amount}
            onChange={(val) => setAmount(val)}
            style={{ width: 150 }}
          />
          <Select<Necessity>
            value={necessity}
            onChange={(val) => setNecessity(val)}
            style={{ width: 140 }}
            options={[
              { value: 'necessary', label: 'Necessary' },
              { value: 'unnecessary', label: 'Unnecessary' },
            ]}
          />
          <Select<string>
            value={selectedCategory}
            onChange={(val) => setCategory(val)}
            style={{ width: 160 }}
            options={categoryOptions}
          />
          <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>
            Add
          </Button>
        </Form>
      </Card>

      {/* Spending List */}
      <Card
        title="Spending List"
        extra={
          items.length > 0 ? (
            <Button type="link" danger size="small" onClick={onClearList}>
              Clear List
            </Button>
          ) : null
        }
      >
        {items.length === 0 ? (
          <Empty description="No spending items yet. Enter your income above and add what you plan to spend on." />
        ) : (
          <List
            dataSource={items}
            renderItem={(item) => {
              const isUnnecessary = item.necessity === 'unnecessary';
              return (
                <List.Item
                  actions={[
                    <Typography.Text strong key="amount">
                      {formatCurrency(item.amount)}
                    </Typography.Text>,
                    <Button
                      key="edit"
                      type="text"
                      icon={<EditOutlined />}
                      onClick={() => openEditModal(item)}
                      aria-label="Edit item"
                    />,
                    <Button
                      key="delete"
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => onDeleteItem(item.id)}
                      aria-label="Delete item"
                    />,
                  ]}
                >
                  <Space size={12}>
                    <Checkbox
                      checked={Boolean(item.paid)}
                      onChange={() => onTogglePaid(item.id)}
                    />
                    <Typography.Text delete={Boolean(item.paid)} strong={!item.paid}>
                      {item.name}
                    </Typography.Text>
                    <Tag color={isUnnecessary ? 'gold' : 'geekblue'}>
                      {isUnnecessary ? 'Unnecessary' : 'Necessary'}
                    </Tag>
                    <Tag>{item.category || 'Uncategorized'}</Tag>
                  </Space>
                </List.Item>
              );
            }}
          />
        )}
      </Card>

      <Modal
        open={Boolean(editingItem)}
        title="Edit Spending Item"
        onCancel={() => setEditingItem(null)}
        onOk={handleSaveEdit}
        okText="Save"
      >
        <Space direction="vertical" size={12} style={{ width: '100%', paddingTop: 8 }}>
          <Input
            placeholder="Item name"
            maxLength={80}
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onPressEnter={handleSaveEdit}
          />
          <InputNumber
            prefix="฿"
            min={0.01}
            step={10}
            precision={2}
            placeholder="0.00"
            value={editAmount}
            onChange={(val) => setEditAmount(val)}
            style={{ width: '100%' }}
          />
          <Select<Necessity>
            value={editNecessity}
            onChange={(val) => setEditNecessity(val)}
            style={{ width: '100%' }}
            options={[
              { value: 'necessary', label: 'Necessary' },
              { value: 'unnecessary', label: 'Unnecessary' },
            ]}
          />
          <Select<string>
            value={editCategory}
            onChange={(val) => setEditCategory(val)}
            style={{ width: '100%' }}
            options={categoryOptions}
          />
        </Space>
      </Modal>
    </Space>
  );
}
