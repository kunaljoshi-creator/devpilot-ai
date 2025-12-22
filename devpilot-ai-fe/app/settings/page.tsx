'use client'

import { useState, useEffect } from 'react'
import { Key, Brain, Moon, Sun, User, CreditCard, Eye, EyeOff, Save, Settings as SettingsIcon, Shield, Zap, CheckCircle2 } from 'lucide-react'
import { showToast } from '@/components/ui/Toast'
import { Sidebar } from '@/components/dashboard/layout/Sidebar'
import { useSidebar } from '@/lib/contexts/SidebarContext'
import { motion } from 'framer-motion'

export default function Settings() {
  const { sidebarWidth } = useSidebar()
  const [darkMode, setDarkMode] = useState(true)
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({})
  const [apiKeys, setApiKeys] = useState({
    gemini: '',
    github: '',
    openai: '',
    anthropic: '',
  })
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('devpilot-settings')
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings)
        setApiKeys(settings.apiKeys || apiKeys)
        setSelectedModel(settings.selectedModel || selectedModel)
        setDarkMode(settings.darkMode !== undefined ? settings.darkMode : true)
      } catch (e) {
        console.error('Failed to load settings:', e)
      }
    }
  }, [])

  const toggleKeyVisibility = (key: string) => {
    setShowKeys({ ...showKeys, [key]: !showKeys[key] })
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const settings = {
        apiKeys,
        selectedModel,
        darkMode,
        savedAt: new Date().toISOString(),
      }
      
      localStorage.setItem('devpilot-settings', JSON.stringify(settings))
      
      // Also save to backend if available (for cloud sync)
      // await saveSettingsToBackend(settings)
      
      showToast('Settings saved successfully!', 'success')
    } catch (error: any) {
      showToast('Failed to save settings', 'error')
      console.error('Failed to save settings:', error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0E27]">
      <Sidebar />
      <main 
        className="min-h-screen overflow-y-auto transition-all duration-300 ease-in-out"
        style={{ marginLeft: `${sidebarWidth}px` }}
      >
        <div className="max-w-5xl mx-auto px-8 py-12">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-12"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00E8FF] to-[#9D6CFF] flex items-center justify-center shadow-[0_0_30px_rgba(0,232,255,0.4)]">
                <SettingsIcon className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">Settings</h1>
                <p className="text-white/60 text-lg">Manage your preferences and configuration</p>
              </div>
            </div>
          </motion.div>

          <div className="space-y-6">
          {/* API Keys Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <SettingsSection
              icon={<Key size={20} />}
              title="API Keys"
              description="Configure API keys for AI services and integrations"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ApiKeyField
                  label="Gemini API Key"
                  value={apiKeys.gemini}
                  onChange={(v) => setApiKeys({ ...apiKeys, gemini: v })}
                  showKey={showKeys.gemini}
                  onToggle={() => toggleKeyVisibility('gemini')}
                  description="Required for AI features"
                  required
                  link="https://makersuite.google.com/app/apikey"
                />
                <ApiKeyField
                  label="GitHub Personal Access Token"
                  value={apiKeys.github}
                  onChange={(v) => setApiKeys({ ...apiKeys, github: v })}
                  showKey={showKeys.github}
                  onToggle={() => toggleKeyVisibility('github')}
                  description="For private repository access"
                />
                <ApiKeyField
                  label="OpenAI API Key"
                  value={apiKeys.openai}
                  onChange={(v) => setApiKeys({ ...apiKeys, openai: v })}
                  showKey={showKeys.openai}
                  onToggle={() => toggleKeyVisibility('openai')}
                  description="For OpenAI integration"
                />
                <ApiKeyField
                  label="Anthropic API Key"
                  value={apiKeys.anthropic}
                  onChange={(v) => setApiKeys({ ...apiKeys, anthropic: v })}
                  showKey={showKeys.anthropic}
                  onToggle={() => toggleKeyVisibility('anthropic')}
                  description="For Claude integration"
                />
              </div>
            </SettingsSection>
          </motion.div>

          {/* Model Selection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <SettingsSection
              icon={<Brain size={20} />}
              title="AI Model"
              description="Select the AI model for architecture generation"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', badge: 'Fast', recommended: true },
                  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', badge: 'Powerful' },
                  { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', badge: 'Balanced' },
                  { id: 'gpt-4', name: 'GPT-4', badge: 'Premium' },
                  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', badge: 'Economy' },
                ].map((model) => (
                  <motion.label
                    key={model.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`
                      relative flex items-center gap-4 p-4 rounded-xl cursor-pointer border-2 transition-all group
                      ${
                        selectedModel === model.id
                          ? 'border-[#00E8FF] bg-gradient-to-br from-[#00E8FF]/20 to-[#9D6CFF]/20 shadow-[0_0_20px_rgba(0,232,255,0.3)]'
                          : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                      }
                    `}
                  >
                    <div className={`
                      w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
                      ${selectedModel === model.id 
                        ? 'border-[#00E8FF] bg-[#00E8FF]' 
                        : 'border-white/30 group-hover:border-white/50'
                      }
                    `}>
                      {selectedModel === model.id && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white font-semibold">{model.name}</span>
                        {model.recommended && (
                          <span className="px-2 py-0.5 rounded-full bg-[#00E8FF]/20 text-[#00E8FF] text-xs font-medium">
                            Recommended
                          </span>
                        )}
                      </div>
                      <span className="text-white/50 text-xs">{model.badge}</span>
                    </div>
                    {selectedModel === model.id && (
                      <CheckCircle2 className="w-5 h-5 text-[#00E8FF]" />
                    )}
                    <input
                      type="radio"
                      name="model"
                      value={model.id}
                      checked={selectedModel === model.id}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="sr-only"
                    />
                  </motion.label>
                ))}
              </div>
            </SettingsSection>
          </motion.div>

          {/* Theme Control */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <SettingsSection
              icon={darkMode ? <Moon size={20} /> : <Sun size={20} />}
              title="Appearance"
              description="Customize the look and feel of the interface"
            >
              <div className="flex items-center justify-between p-6 glass-strong rounded-xl border border-white/10">
                <div className="flex items-center gap-4">
                  {darkMode ? (
                    <Moon className="w-6 h-6 text-[#00E8FF]" />
                  ) : (
                    <Sun className="w-6 h-6 text-[#9D6CFF]" />
                  )}
                  <div>
                    <div className="text-white font-semibold text-lg mb-1">Dark Mode</div>
                    <div className="text-white/60 text-sm">Use dark theme for better focus</div>
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setDarkMode(!darkMode)}
                  className={`relative w-16 h-9 rounded-full transition-all shadow-lg ${
                    darkMode 
                      ? 'bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF]' 
                      : 'bg-white/20'
                  }`}
                >
                  <motion.div
                    animate={{
                      x: darkMode ? 32 : 4,
                    }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="absolute top-1 w-7 h-7 bg-white rounded-full shadow-lg flex items-center justify-center"
                  >
                    {darkMode ? (
                      <Moon className="w-4 h-4 text-[#00E8FF]" />
                    ) : (
                      <Sun className="w-4 h-4 text-[#9D6CFF]" />
                    )}
                  </motion.div>
                </motion.button>
              </div>
            </SettingsSection>
          </motion.div>

          {/* Account & Billing */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <SettingsSection
              icon={<User size={20} />}
              title="Account & Billing"
              description="Manage your account settings and subscription"
            >
              <div className="space-y-3">
                <AccountCard
                  icon={<User className="w-5 h-5" />}
                  title="Email"
                  value="user@example.com"
                  action="Change"
                  onAction={() => showToast('Email change coming soon', 'info')}
                />
                <AccountCard
                  icon={<Zap className="w-5 h-5" />}
                  title="Plan"
                  value="Pro - $29/month"
                  badge="Active"
                  action="Manage"
                  onAction={() => showToast('Plan management coming soon', 'info')}
                />
                <AccountCard
                  icon={<CreditCard className="w-5 h-5" />}
                  title="Payment Method"
                  value="•••• •••• •••• 4242"
                  action="Update"
                  onAction={() => showToast('Payment update coming soon', 'info')}
                />
              </div>
            </SettingsSection>
          </motion.div>

          {/* Save Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.5 }}
            className="flex justify-end pt-6 border-t border-white/10"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSave}
              disabled={saving}
              className="px-8 py-4 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-xl text-white font-semibold hover:shadow-[0_0_30px_rgba(0,232,255,0.5)] transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-lg"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save All Settings
                </>
              )}
            </motion.button>
          </motion.div>
        </div>
      </div>
      </main>
    </div>
  )
}

function SettingsSection({ icon, title, description, children }: { icon: React.ReactNode, title: string, description: string, children: React.ReactNode }) {
  return (
    <div className="glass-strong rounded-2xl border border-white/10 p-8 shadow-xl">
      <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/10">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00E8FF]/20 to-[#9D6CFF]/20 flex items-center justify-center text-[#00E8FF] border border-[#00E8FF]/30">
          {icon}
        </div>
        <div>
          <h3 className="text-xl font-bold text-white mb-1">{title}</h3>
          <p className="text-white/60 text-sm">{description}</p>
        </div>
      </div>
      {children}
    </div>
  )
}

function ApiKeyField({ label, value, onChange, showKey, onToggle, description, required, link }: { 
  label: string
  value: string
  onChange: (v: string) => void
  showKey: boolean
  onToggle: () => void
  description?: string
  required?: boolean
  link?: string
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-white font-semibold text-sm">
          {label}
          {required && <span className="text-[#00E8FF] ml-1">*</span>}
        </label>
        {link && (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#00E8FF] hover:text-[#52efff] transition-colors flex items-center gap-1"
          >
            Get key
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        )}
      </div>
      <div className="relative">
        <input
          type={showKey ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter API key..."
          className="w-full px-4 py-3 glass rounded-xl text-white placeholder:text-white/40 outline-none border border-white/10 focus:border-[#00E8FF] focus:ring-2 focus:ring-[#00E8FF]/20 transition-all pr-12"
        />
        <button
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-lg transition-all"
          type="button"
        >
          {showKey ? (
            <EyeOff className="w-5 h-5 text-white/60 hover:text-white" />
          ) : (
            <Eye className="w-5 h-5 text-white/60 hover:text-white" />
          )}
        </button>
      </div>
      {description && (
        <p className="text-white/50 text-xs">{description}</p>
      )}
    </div>
  )
}

function AccountCard({ icon, title, value, badge, action, onAction }: {
  icon: React.ReactNode
  title: string
  value: string
  badge?: string
  action: string
  onAction: () => void
}) {
  return (
    <div className="flex items-center justify-between p-5 glass rounded-xl border border-white/10 hover:border-white/20 transition-all group">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#00E8FF]/10 to-[#9D6CFF]/10 flex items-center justify-center text-[#00E8FF] border border-[#00E8FF]/20">
          {icon}
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="text-white font-semibold">{title}</div>
            {badge && (
              <span className="px-2 py-0.5 rounded-full bg-[#00E8FF]/20 text-[#00E8FF] text-xs font-medium">
                {badge}
              </span>
            )}
          </div>
          <div className="text-white/60 text-sm">{value}</div>
        </div>
      </div>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onAction}
        className="px-5 py-2.5 border border-white/20 rounded-lg text-white hover:bg-white/10 hover:border-[#00E8FF]/50 transition-all text-sm font-medium"
      >
        {action}
      </motion.button>
    </div>
  )
}

