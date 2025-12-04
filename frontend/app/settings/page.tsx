'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Key, Brain, Moon, Sun, User, CreditCard, Eye, EyeOff, Save } from 'lucide-react'
import Link from 'next/link'
import { showToast } from '@/components/ui/Toast'

export default function Settings() {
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
      {/* Header */}
      <header className="glass-strong border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <Link href="/dashboard" className="p-2 glass rounded-lg hover:bg-white/5 transition-all">
            <ArrowLeft className="w-5 h-5 text-white" />
          </Link>
          <h1 className="text-2xl font-bold gradient-text">Settings</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-8">
        <div className="space-y-8">
          {/* API Keys Section */}
          <SettingsSection
            icon={<Key />}
            title="API Keys"
            description="Manage your API keys for different services"
          >
            <div className="space-y-4">
              <ApiKeyField
                label="Gemini API Key"
                value={apiKeys.gemini}
                onChange={(v) => setApiKeys({ ...apiKeys, gemini: v })}
                showKey={showKeys.gemini}
                onToggle={() => toggleKeyVisibility('gemini')}
                description="Required for AI features. Get your key from https://makersuite.google.com/app/apikey"
              />
              <ApiKeyField
                label="GitHub Personal Access Token"
                value={apiKeys.github}
                onChange={(v) => setApiKeys({ ...apiKeys, github: v })}
                showKey={showKeys.github}
                onToggle={() => toggleKeyVisibility('github')}
                description="Optional. Required for private repository access"
              />
              <ApiKeyField
                label="OpenAI API Key"
                value={apiKeys.openai}
                onChange={(v) => setApiKeys({ ...apiKeys, openai: v })}
                showKey={showKeys.openai}
                onToggle={() => toggleKeyVisibility('openai')}
                description="Optional. For future OpenAI integration"
              />
              <ApiKeyField
                label="Anthropic API Key"
                value={apiKeys.anthropic}
                onChange={(v) => setApiKeys({ ...apiKeys, anthropic: v })}
                showKey={showKeys.anthropic}
                onToggle={() => toggleKeyVisibility('anthropic')}
                description="Optional. For future Claude integration"
              />
            </div>
          </SettingsSection>

          {/* Model Selection */}
          <SettingsSection
            icon={<Brain />}
            title="AI Model"
            description="Choose your preferred AI model"
          >
            <div className="space-y-3">
              {['gemini-2.5-flash', 'gemini-1.5-pro', 'gemini-1.5-flash', 'gpt-4', 'gpt-3.5-turbo'].map((model) => (
                <label
                  key={model}
                  className={`flex items-center gap-3 p-4 glass rounded-lg cursor-pointer border transition-all ${
                    selectedModel === model
                      ? 'border-[#00E8FF] bg-[#00E8FF]/10'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <input
                    type="radio"
                    name="model"
                    value={model}
                    checked={selectedModel === model}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-4 h-4 text-[#00E8FF]"
                  />
                  <span className="text-white font-semibold">{model}</span>
                  {selectedModel === model && (
                    <span className="ml-auto text-xs text-[#00E8FF]">Active</span>
                  )}
                </label>
              ))}
            </div>
          </SettingsSection>

          {/* Theme Control */}
          <SettingsSection
            icon={darkMode ? <Moon /> : <Sun />}
            title="Theme"
            description="Customize your appearance"
          >
            <div className="flex items-center justify-between p-4 glass rounded-lg">
              <div>
                <div className="text-white font-semibold">Dark Mode</div>
                <div className="text-white/60 text-sm">Use dark theme interface</div>
              </div>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`relative w-14 h-8 rounded-full transition-all ${
                  darkMode ? 'bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF]' : 'bg-white/20'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    darkMode ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </SettingsSection>

          {/* Account & Billing */}
          <SettingsSection
            icon={<User />}
            title="Account"
            description="Manage your account and billing"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 glass rounded-lg">
                <div>
                  <div className="text-white font-semibold">Email</div>
                  <div className="text-white/60 text-sm">user@example.com</div>
                </div>
                <button className="px-4 py-2 border border-white/20 rounded-lg text-white hover:bg-white/5 transition-all text-sm">
                  Change
                </button>
              </div>

              <div className="flex items-center justify-between p-4 glass rounded-lg">
                <div>
                  <div className="text-white font-semibold">Plan</div>
                  <div className="text-white/60 text-sm">Pro - $29/month</div>
                </div>
                <button className="px-4 py-2 border border-white/20 rounded-lg text-white hover:bg-white/5 transition-all text-sm">
                  Manage
                </button>
              </div>

              <div className="flex items-center justify-between p-4 glass rounded-lg">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-white/60" />
                  <div>
                    <div className="text-white font-semibold">Payment Method</div>
                    <div className="text-white/60 text-sm">•••• •••• •••• 4242</div>
                  </div>
                </div>
                <button className="px-4 py-2 border border-white/20 rounded-lg text-white hover:bg-white/5 transition-all text-sm">
                  Update
                </button>
              </div>
            </div>
          </SettingsSection>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-8 py-3 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-xl text-white font-semibold hover:shadow-neon-cyan transition-all hover:scale-105 ripple flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Settings
                </>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}

function SettingsSection({ icon, title, description, children }: { icon: React.ReactNode, title: string, description: string, children: React.ReactNode }) {
  return (
    <div className="glass-strong rounded-xl border border-white/10 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#00E8FF]/20 to-[#9D6CFF]/20 flex items-center justify-center text-[#00E8FF]">
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <p className="text-white/60 text-sm">{description}</p>
        </div>
      </div>
      {children}
    </div>
  )
}

function ApiKeyField({ label, value, onChange, showKey, onToggle, description }: { label: string, value: string, onChange: (v: string) => void, showKey: boolean, onToggle: () => void, description?: string }) {
  return (
    <div>
      <label className="block text-white font-semibold mb-2 text-sm">{label}</label>
      <div className="relative">
        <input
          type={showKey ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter API key..."
          className="w-full px-4 py-3 glass rounded-lg text-white placeholder:text-white/40 outline-none border border-white/10 focus:border-[#00E8FF] transition-all pr-12"
        />
        <button
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-white/5 rounded transition-all"
        >
          {showKey ? (
            <EyeOff className="w-5 h-5 text-white/60" />
          ) : (
            <Eye className="w-5 h-5 text-white/60" />
          )}
        </button>
      </div>
      {description && (
        <p className="text-white/50 text-xs mt-1.5">{description}</p>
      )}
    </div>
  )
}

