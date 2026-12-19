import { useState } from 'react';
import {
  Button,
  Card,
  Divider,
  Input,
  Modal,
  Segmented,
  Space,
  Typography,
} from 'antd';
import {
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  MoonOutlined,
  PlusOutlined,
  SlidersOutlined,
  SunOutlined,
  UpOutlined,
} from '@ant-design/icons';
import type { Theme } from '../types';

interface PreferencesModalProps {
  isOpen: boolean;
  theme: Theme;
  categories: string[];
  onThemeChange: (theme: Theme) => void;
  onAddCategory: (category: string) => void;
  onEditCategory: (oldCategory: string, newCategory: string) => void;
  onDeleteCategory: (category: string) => void;
  onClose: () => void;
}

export default function PreferencesModal({
  isOpen,
  theme,
  categories,
  onThemeChange,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onClose,
}: PreferencesModalProps) {
  const [newCategory, setNewCategory] = useState('');
  const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(false);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');

  const handleAdd = () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    onAddCategory(trimmed);
    setNewCategory('');
  };

  const startEdit = (cat: string) => {
    setEditingCategory(cat);
    setEditingValue(cat);
  };

  const saveEdit = () => {
    if (!editingCategory) return;
    const trimmed = editingValue.trim();
    if (trimmed) {
      onEditCategory(editingCategory, trimmed);
    }
    setEditingCategory(null);
    setEditingValue('');
  };

  return (
    <Modal
      open={isOpen}
      onCancel={onClose}
      footer={null}
      title={
        <Space>
          <SlidersOutlined style={{ color: '#4f46e5' }} />
          <span>Preferences</span>
        </Space>
      }
    >
      {/* 1st Preference: Theme */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 0',
        }}
      >
        <div>
          <Typography.Text strong style={{ display: 'block' }}>
            Theme
          </Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Choose Light or Dark appearance
          </Typography.Text>
        </div>
        <Segmented<Theme>
          value={theme}
          onChange={(val) => onThemeChange(val)}
          options={[
            { label: 'Light', value: 'light', icon: <SunOutlined /> },
            { label: 'Dark', value: 'dark', icon: <MoonOutlined /> },
          ]}
        />
      </div>

      <Divider style={{ margin: '12px 0' }} />

      {/* 2nd Preference: Spending Categories */}
      <div style={{ padding: '12px 0' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <Typography.Text strong style={{ display: 'block' }}>
              Spending Categories
            </Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              Add, edit, or remove spending categories ({categories.length} configured)
            </Typography.Text>
          </div>
          <Button
            type="text"
            size="small"
            onClick={() => setIsCategoriesExpanded((prev) => !prev)}
            icon={isCategoriesExpanded ? <UpOutlined /> : <DownOutlined />}
            iconPosition="end"
          >
            {isCategoriesExpanded ? 'Collapse' : 'Expand'}
          </Button>
        </div>

        {isCategoriesExpanded && (
          <div style={{ marginTop: 14 }}>
            <Space.Compact style={{ width: '100%', marginBottom: 12 }}>
              <Input
                placeholder="New category (e.g., Food, Rent, Transport)"
                value={newCategory}
                maxLength={32}
                onChange={(e) => setNewCategory(e.target.value)}
                onPressEnter={handleAdd}
              />
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                Add
              </Button>
            </Space.Compact>

            {categories.length === 0 ? (
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                No categories configured yet. Items will default to &quot;Uncategorized&quot;.
              </Typography.Text>
            ) : (
              <Space direction="vertical" size={8} style={{ width: '100%' }}>
                {categories.map((cat) => {
                  const isEditing = editingCategory === cat;
                  return (
                    <Card
                      key={cat}
                      size="small"
                      styles={{
                        body: {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          padding: '8px 12px',
                        },
                      }}
                    >
                      {isEditing ? (
                        <>
                          <Input
                            size="small"
                            value={editingValue}
                            maxLength={32}
                            onChange={(e) => setEditingValue(e.target.value)}
                            onPressEnter={saveEdit}
                            autoFocus
                          />
                          <Space size={4}>
                            <Button
                              type="text"
                              size="small"
                              icon={<CheckOutlined />}
                              onClick={saveEdit}
                              aria-label="Save category"
                            />
                            <Button
                              type="text"
                              size="small"
                              icon={<CloseOutlined />}
                              onClick={() => setEditingCategory(null)}
                              aria-label="Cancel edit"
                            />
                          </Space>
                        </>
                      ) : (
                        <>
                          <Typography.Text strong>{cat}</Typography.Text>
                          <Space size={4}>
                            <Button
                              type="text"
                              size="small"
                              icon={<EditOutlined />}
                              onClick={() => startEdit(cat)}
                              aria-label={`Edit ${cat}`}
                            />
                            <Button
                              type="text"
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => onDeleteCategory(cat)}
                              aria-label={`Remove ${cat}`}
                            />
                          </Space>
                        </>
                      )}
                    </Card>
                  );
                })}
              </Space>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
