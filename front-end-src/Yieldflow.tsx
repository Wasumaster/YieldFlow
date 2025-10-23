import { useConnection, useWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import { Connection, PublicKey, Transaction } from '@solana/web3.js'
import React, { useState, useEffect } from 'react'
import './Mainpage.css'
import LogoYield from './LogoYield.png'

const Yieldflow = () => {
  // Solana wallet hooks
  const { connection } = useConnection()
  const { publicKey, sendTransaction, wallet } = useWallet()
  
  // State variables
  const [apy, setApy] = useState(6.42)
  const [tvl, setTvl] = useState(1250000)
  const [holders, setHolders] = useState(432)
  const [activeTab, setActiveTab] = useState('overview')
  const [stakeAmount, setStakeAmount] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [rewards, setRewards] = useState(0)
  const [userStake, setUserStake] = useState(0)
  const [conversionRate] = useState(160) // SOL to USDC rate
  const [msolRate] = useState(1.02) // mSOL to SOL rate
  const [selectedPeriod, setSelectedPeriod] = useState('month')
  const [customPeriod, setCustomPeriod] = useState('')

  // Chart data
  const apyData = [5.8, 6.1, 6.3, 6.5, 6.4, 6.2, 6.4]
  const volumeData = [1.2, 1.8, 2.3, 3.1, 2.7, 3.5, 4.2]
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']

  // Simulate live data updates
  useEffect(() => {
  const interval = setInterval(() => {
    setApy(prev => Math.max(4, Math.min(8, prev + (Math.random() * 0.2 - 0.1))));
    setTvl(prev => Math.max(1_000_000, prev + Math.floor(Math.random() * 20_000 - 10_000)));
    setHolders(prev => Math.max(400, prev + Math.floor(Math.random() * 20 - 10)));
    
    if (userStake > 0) {
      setRewards(prev => prev + (userStake * apy / 100 / 365 / 24 / 12)); // Hourly rewards
    }
  }, 5000);

  return () => clearInterval(interval);
}, [userStake, apy]);

  // Formatting functions
  const formatNumber = (num: number) => new Intl.NumberFormat('en-US').format(num)
  const formatCurrency = (num: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num)

  // Handle stake action
  const handleStake = async () => {
    const amount = parseFloat(stakeAmount)
    if (!stakeAmount || isNaN(amount) || amount <= 0 || !publicKey) return
    
    setIsLoading(true)
    try {
      // Here you would implement actual staking logic
      // For now we'll just simulate it
      setUserStake(prev => prev + amount)
      setStakeAmount('')
    } catch (error) {
      console.error('Staking error:', error)
      alert('Staking failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Calculate estimated rewards
  const calculateTotalRewards = () => {
    if (!stakeAmount) return 0
    
    let days
    switch(selectedPeriod) {
      case 'week': days = 7; break
      case 'month': days = 30; break
      case 'year': days = 365; break
      case '2 years': days = 730; break
      case 'custom': days = parseInt(customPeriod) || 0; break
      default: days = 30
    }
    
    return parseFloat(stakeAmount) * apy / 100 * (days/365)
  }

  // Handle claim rewards action
  const handleClaimRewards = async () => {
    if (rewards <= 0 || !publicKey) return
    
    setIsLoading(true)
    try {
      // Here you would implement actual claim logic
      // For now we'll just simulate it
      setRewards(0)
      alert(`Successfully claimed ${(rewards * conversionRate).toFixed(2)} USDC!`)
    } catch (error) {
      console.error('Claim error:', error)
      alert('Claim failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Render bar chart component
  const renderBarChart = (data: number[], color: string, unit = '') => {
    const maxValue = Math.max(...data)
    return (
      <div className="chart-container">
        <div className="chart-bars-container">
          <div className="chart-bars">
            {data.map((value, i) => (
              <div key={i} className="chart-bar-wrapper">
                <div className="bar-value">{value}{unit}</div>
                <div 
                  className="chart-bar" 
                  style={{
                    height: `${(value / maxValue) * 70}%`,
                    backgroundColor: color
                  }}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="chart-months">
          {months.map((month, i) => (
            <span key={i} className="month-label">{month}</span>
          ))}
        </div>
      </div>
    )
  }

  // Shorten wallet address for display
  const shortenAddress = (address: string) => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`
  }

  return (
    <div className="yieldflow-app">
      <header className="app-header">
        <div style={{ width: "120px", visibility: "hidden" }}></div>
        
        <div className="logo-container">
          <img src={LogoYield} alt="Yieldflow Logo" className="logo" />
          <h1>Yieldflow</h1>
        </div>
        
        <div className="wallet-section">
          {publicKey ? (
            <div className="wallet-connected">
              <span>{userStake.toFixed(2)} SOL</span>
              <span>{shortenAddress(publicKey.toString())}</span>
            </div>
          ) : (
            <WalletMultiButton className="connect-wallet-btn" />
          )}
        </div>
      </header>

      <div className="center-nav">
        <nav className="app-tabs">
          {['overview', 'stake', 'rewards', 'analytics'].map(tab => (
            <button
              key={tab}
              className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      <main className="app-main">
        {activeTab === 'overview' && (
          <div className="tab-content">
            <div className="action-banner">
              <div className="action-content">
                <h2>Start Earning with Yieldflow</h2>
                <p>Stake your SOL to earn passive income</p>
                <button 
                  className="stake-now-btn"
                  onClick={() => setActiveTab('stake')}
                >
                  Stake Now
                </button>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <h3>APY</h3>
                <div className="stat-value">{apy.toFixed(2)}%</div>
                <div className="stat-change positive">+0.12%</div>
              </div>
              <div className="stat-card">
                <h3>TVL</h3>
                <div className="stat-value">{formatCurrency(tvl)}</div>
                <div className="stat-change positive">+2.4%</div>
              </div>
              <div className="stat-card">
                <h3>Holders</h3>
                <div className="stat-value">{formatNumber(holders)}</div>
                <div className="stat-change positive">+42</div>
              </div>
            </div>

            <div className="charts-section">
              <div className="chart-container">
                <h2>SOL Staking APY</h2>
                {renderBarChart(apyData, '#00FFA3', '%')}
              </div>
              <div className="chart-container">
                <h2>Protocol Volume</h2>
                {renderBarChart(volumeData, '#A161FB', 'M')}
              </div>
            </div>

            <div className="how-it-works">
              <h2>How Yieldflow Works</h2>
              <div className="steps-container">
                {[
                  "Deposit SOL into the system",
                  "Smart contract registers the initial rate",
                  "System monitors SOL rate daily",
                  "Yield is automatically calculated",
                  "Yield is converted to USDC",
                  "User retains full value of SOL"
                ].map((step, i) => (
                  <div key={i} className="step">
                    <div className="step-number">{i + 1}</div>
                    <div className="step-content">
                      <p>{step}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stake' && (
          <div className="tab-content stake-tab">
            <div className="stake-container">
              <h2>Stake SOL</h2>
              <div className="stake-form">
                <div className="input-group">
                  <label>Amount to Stake</label>
                  <div className="input-wrapper">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={stakeAmount}
                      onChange={(e) => setStakeAmount(e.target.value)}
                      placeholder="0.0"
                    />
                    <span>SOL</span>
                  </div>
                  <div className="balance-info">
                    Wallet Balance: {publicKey ? "100.00 SOL" : "Connect wallet"}
                  </div>
                </div>

                <div className="input-group">
                  <label>Withdrawal Period</label>
                  <div className="period-options">
                    <div className="period-buttons">
                      {['Week', 'Month', 'Year', '2 Years'].map((period) => (
                        <button
                          key={period}
                          className={`period-btn ${selectedPeriod === period.toLowerCase() ? 'active' : ''}`}
                          onClick={() => {
                            setSelectedPeriod(period.toLowerCase())
                            setCustomPeriod('')
                          }}
                        >
                          {period}
                        </button>
                      ))}
                      <button
                        className={`period-btn ${selectedPeriod === 'custom' ? 'active' : ''}`}
                        onClick={() => setSelectedPeriod('custom')}
                      >
                        Custom
                      </button>
                    </div>
                    
                    {selectedPeriod === 'custom' && (
                      <div className="custom-period-input">
                        <input
                          type="number"
                          min="1"
                          value={customPeriod}
                          onChange={(e) => setCustomPeriod(e.target.value)}
                          placeholder="Enter days"
                        />
                        <span>days</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="stake-info">
                  <div className="info-row">
                    <span>APY</span>
                    <span>{apy.toFixed(2)}%</span>
                  </div>
                  <div className="info-row">
                    <span>Lock Period</span>
                    <span>
                      {selectedPeriod === 'week' && '7 days'}
                      {selectedPeriod === 'month' && '30 days'}
                      {selectedPeriod === 'year' && '365 days'}
                      {selectedPeriod === '2 years' && '730 days'}
                      {selectedPeriod === 'custom' && `${customPeriod || '0'} days`}
                    </span>
                  </div>
                  <div className="info-row">
                    <span>Total Estimated Rewards</span>
                    <span>
                      {calculateTotalRewards().toFixed(6)} SOL
                    </span>
                  </div>
                </div>

                <button 
                  className="stake-btn"
                  onClick={handleStake}
                  disabled={!stakeAmount || isLoading || !publicKey || parseFloat(stakeAmount) <= 0}
                >
                  {isLoading ? 'Processing...' : 'Stake Now'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'rewards' && (
          <div className="tab-content">
            <div className="rewards-dashboard">
              <div className="yield-flow">
                <h2>Your mSOL Yield Flow</h2>
                <div></div>
                <p className="text-secondary"> </p>
                
                <div className="yield-stats">
                  <div className="yield-card">
                    <h3>Current mSOL Balance</h3>
                    <div className="stat-value">{userStake.toFixed(6)} mSOL</div>
                  </div>
                  <div className="yield-card">
                    <h3>Accumulated Yield</h3>
                    <div className="stat-value" style={{ color: 'var(--positive)' }}>{rewards.toFixed(6)} SOL</div>
                  </div>
                  <div className="yield-card">
                    <h3>Converted to USDC</h3>
                    <div className="stat-value">{(rewards * conversionRate).toFixed(2)} USDC</div>
                  </div>
                </div>

                <div className="conversion-rate">
                  <div>
                    <h3>Current Conversion Rate</h3>
                    <p>Based on mSOL/SOL price and SOL/USDC</p>
                  </div>
                  <div className="conversion-rate-value">
                    1 SOL = {conversionRate} USDC
                  </div>
                </div>

                <div className="claim-section">
                  <div className="claim-card">
                    <h3>Available for Claim</h3>
                    <div className="stat-value" style={{ fontSize: '2rem', margin: '1rem 0' }}>
                      {(rewards * conversionRate).toFixed(2)} <span className="usdc-badge">USDC</span>
                    </div>
                    <button 
                      className="stake-now-btn" 
                      onClick={handleClaimRewards}
                      disabled={rewards <= 0 || !publicKey}
                    >
                      {isLoading ? 'Processing...' : 'Claim USDC Rewards'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="yield-flow">
                <h3 className="text-xl font-semibold mb-4">Yield History</h3>
                <div className="history-container">
                  {[
                    {
                      id: 1,
                      date: '2023-05-15',
                      amount: 42.36,
                      type: "Auto-converted",
                      status: "Claimed",
                      txHash: "3XmP...9dF2"
                    },
                    {
                      id: 2,
                      date: '2023-04-28',
                      amount: 38.21,
                      type: "Auto-converted",
                      status: "Claimed", 
                      txHash: "5HgK...2nL7"
                    },
                    {
                      id: 3, 
                      date: '2023-04-10',
                      amount: 35.74,
                      type: "Auto-converted",
                      status: "Claimed",
                      txHash: "8JmN...4pQ9"
                    }
                  ].map((item) => (
                    <div key={item.id} className="history-item">
                      <div className="history-date">{item.date}</div>
                      <div className="history-amount positive">
                        +{item.amount.toFixed(2)} USDC
                      </div>
                      <div className="history-type">{item.type}</div>
                      <div className="history-status">
                        <span className="status-badge">{item.status}</span>
                      </div>
                      <div className="history-link">
                        <a 
                          href={`https://solscan.io/tx/${item.txHash}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="tx-link"
                        >
                          View
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-logo">
            <img src={LogoYield} alt="Yieldflow Logo" className="logo" />
            <span>Yieldflow</span>
          </div>
          <div className="footer-links">
            <a href="#">Docs</a>
            <a href="https://x.com/Yieldflowco" target="_blank" rel="noopener noreferrer">Twitter</a>
            <a href="#">Discord</a>
          </div>
          <div className="footer-copy">
            © {new Date().getFullYear()} Yieldflow Protocol
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Yieldflow