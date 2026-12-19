import { Card, Col, InputNumber, Row, Statistic, Typography } from 'antd';
import { BankOutlined, ShoppingOutlined, WalletOutlined } from '@ant-design/icons';
import { formatCurrency } from '../utils/format';

interface SummaryCardsProps {
  income: number;
  totalSpent: number;
  itemCount: number;
  onIncomeChange: (income: number) => void;
}

export default function SummaryCards({
  income,
  totalSpent,
  itemCount,
  onIncomeChange,
}: SummaryCardsProps) {
  const remaining = income - totalSpent;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={8}>
        <Card style={{ height: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <Typography.Text type="secondary" strong>
              This Month&apos;s Income
            </Typography.Text>
            <BankOutlined style={{ color: '#10b981', fontSize: 18 }} />
          </div>
          <InputNumber
            prefix="฿"
            min={0}
            step={100}
            precision={2}
            placeholder="0.00"
            value={income > 0 ? income : null}
            onChange={(val) => onIncomeChange(val && val > 0 ? val : 0)}
            style={{ width: '100%', fontSize: 18, fontWeight: 700 }}
            size="large"
          />
        </Card>
      </Col>

      <Col xs={24} sm={8}>
        <Card style={{ height: '100%' }}>
          <Statistic
            title={
              <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Total Spending</span>
                <ShoppingOutlined style={{ color: '#f43f5e', fontSize: 18 }} />
              </span>
            }
            value={formatCurrency(totalSpent)}
            valueStyle={{ color: '#f43f5e', fontWeight: 700 }}
          />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {itemCount} item{itemCount === 1 ? '' : 's'} listed
          </Typography.Text>
        </Card>
      </Col>

      <Col xs={24} sm={8}>
        <Card style={{ height: '100%' }}>
          <Statistic
            title={
              <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Remaining</span>
                <WalletOutlined style={{ color: '#4f46e5', fontSize: 18 }} />
              </span>
            }
            value={formatCurrency(remaining)}
            valueStyle={{
              color: remaining >= 0 ? '#10b981' : '#f43f5e',
              fontWeight: 700,
            }}
          />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {remaining >= 0 ? 'Left after spending' : 'Over budget'}
          </Typography.Text>
        </Card>
      </Col>
    </Row>
  );
}
