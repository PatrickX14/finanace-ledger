import { Button, Input, Layout, Space, Typography } from 'antd';
import { SettingOutlined, WalletOutlined } from '@ant-design/icons';

interface HeaderProps {
  currentMonth: string;
  onMonthChange: (month: string) => void;
  onOpenPreferences: () => void;
  isDark: boolean;
}

export default function Header({
  currentMonth,
  onMonthChange,
  onOpenPreferences,
  isDark,
}: HeaderProps) {
  return (
    <Layout.Header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 30,
        padding: '0 32px',
        height: 64,
        lineHeight: 'normal',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: isDark ? '#1e293b' : '#ffffff',
        borderBottom: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
      }}
    >
      <Space size={12} align="center">
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: '#4f46e5',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
          }}
        >
          <WalletOutlined />
        </div>
        <div>
          <Typography.Title level={5} style={{ margin: 0, lineHeight: 1.2 }}>
            Monthly Budget
          </Typography.Title>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Input income &amp; list what you&apos;ll spend on
          </Typography.Text>
        </div>
      </Space>

      <Space size={8} align="center">
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          Month:
        </Typography.Text>
        <Input
          type="month"
          value={currentMonth}
          onChange={(e) => e.target.value && onMonthChange(e.target.value)}
          style={{ width: 155 }}
        />
        <Button
          type="text"
          icon={<SettingOutlined />}
          onClick={onOpenPreferences}
          aria-label="Preferences"
          title="Preferences"
        />
      </Space>
    </Layout.Header>
  );
}
