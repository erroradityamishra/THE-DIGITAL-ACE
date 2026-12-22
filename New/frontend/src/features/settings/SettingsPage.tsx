import { useState, type FormEvent, useCallback } from 'react';
import { useAuth } from '../../app/AuthProvider';
import { useTheme, type ThemeMode } from '../../app/ThemeProvider';
import { useToast } from '../../components/ui/Toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/Card';
import { RadioGroup } from '../../components/ui/RadioGroup';
import { Checkbox } from '../../components/ui/Checkbox';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';

const themeOptions = [
  { value: 'system', label: 'System', description: 'Match your operating system setting' },
  { value: 'light', label: 'Light', description: 'Always use light mode' },
  { value: 'dark', label: 'Dark', description: 'Always use dark mode' },
] as const;

const densityOptions = [
  { value: 'comfortable', label: 'Comfortable', description: 'Spacious layout with generous padding' },
  { value: 'compact', label: 'Compact', description: 'Dense layout for more content on screen' },
] as const;

export function SettingsPage() {
  const { user, signOut, getAccessToken } = useAuth();
  const { theme, setTheme } = useTheme();
  const { addToast } = useToast();

  const [activeSection, setActiveSection] = useState<string>('account');

  // Account form state
  const [email, setEmail] = useState(user?.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accountErrors, setAccountErrors] = useState<Record<string, string>>({});
  const [accountSubmitting, setAccountSubmitting] = useState(false);
  const [accountSuccess, setAccountSuccess] = useState<string | null>(null);

  // Notifications state
  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    weeklyDigest: true,
    mentorAlerts: true,
    roadmapReminders: true,
    marketingEmails: false,
  });
  const [notificationsSaving, setNotificationsSaving] = useState(false);

  // Appearance state
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [appearanceSaving, setAppearanceSaving] = useState(false);

  // Danger zone modals
  const [showExportModal, setShowExportModal] = useState(false);
  const [showDeleteDataModal, setShowDeleteDataModal] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [deleteAccountConfirm, setDeleteAccountConfirm] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Validation helpers
  const validateAccountForm = useCallback(() => {
    const errors: Record<string, string> = {};
    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address';
    }
    if (newPassword && newPassword.length < 8) {
      errors.newPassword = 'Password must be at least 8 characters';
    }
    if (newPassword && newPassword !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    if (newPassword && !currentPassword) {
      errors.currentPassword = 'Current password is required to change password';
    }
    setAccountErrors(errors);
    return Object.keys(errors).length === 0;
  }, [email, newPassword, confirmPassword, currentPassword]);

  const handleAccountSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAccountSuccess(null);

    if (!validateAccountForm()) return;

    setAccountSubmitting(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Not authenticated');

      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email, newPassword: newPassword || undefined }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message ?? 'Failed to update account');
      }

      setAccountSuccess('Account updated successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      addToast({ variant: 'success', title: 'Saved', message: 'Your account settings have been updated.' });
    } catch (error) {
      setAccountErrors({ submit: error instanceof Error ? error.message : 'Failed to update account' });
      addToast({ variant: 'error', title: 'Error', message: error instanceof Error ? error.message : 'Failed to update account' });
    } finally {
      setAccountSubmitting(false);
    }
  };

  const handleNotificationsSave = async () => {
    setNotificationsSaving(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Not authenticated');

      const response = await fetch('/api/user/notifications', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(notifications),
      });

      if (!response.ok) throw new Error('Failed to save notification preferences');

      addToast({ variant: 'success', title: 'Saved', message: 'Notification preferences updated.' });
    } catch {
      addToast({ variant: 'error', title: 'Error', message: 'Failed to save notification preferences' });
    } finally {
      setNotificationsSaving(false);
    }
  };

  const handleAppearanceSave = async () => {
    setAppearanceSaving(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Not authenticated');

      const response = await fetch('/api/user/appearance', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ density, reducedMotion }),
      });

      if (!response.ok) throw new Error('Failed to save appearance settings');

      addToast({ variant: 'success', title: 'Saved', message: 'Appearance settings updated.' });
    } catch {
      addToast({ variant: 'error', title: 'Error', message: 'Failed to save appearance settings' });
    } finally {
      setAppearanceSaving(false);
    }
  };

  const handleExportData = async () => {
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Not authenticated');

      const response = await fetch('/api/user/export', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to export data');


      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `digital-ace-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setShowExportModal(false);
      addToast({ variant: 'success', title: 'Exported', message: 'Your data has been downloaded.' });
    } catch {
      addToast({ variant: 'error', title: 'Error', message: 'Failed to export data' });
    }
  };

  const handleDeleteData = async () => {
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Not authenticated');

      const response = await fetch('/api/user/data', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to delete data');

      setShowDeleteDataModal(false);
      addToast({ variant: 'success', title: 'Deleted', message: 'Your personal data has been removed.' });
    } catch {
      addToast({ variant: 'error', title: 'Error', message: 'Failed to delete data' });
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteAccountConfirm !== 'DELETE') return;

    setDeletingAccount(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Not authenticated');

      const response = await fetch('/api/user/account', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to delete account');

      await signOut();
      addToast({ variant: 'success', title: 'Account deleted', message: 'Your account has been permanently deleted.' });
    } catch {
      addToast({ variant: 'error', title: 'Error', message: 'Failed to delete account' });
    } finally {
      setDeletingAccount(false);
    }
  };

  const sections = [
    { id: 'account', label: 'Account', icon: 'person' },
    { id: 'notifications', label: 'Notifications', icon: 'notifications' },
    { id: 'appearance', label: 'Appearance', icon: 'palette' },
    { id: 'data', label: 'Data & Privacy', icon: 'storage' },
    { id: 'danger', label: 'Danger Zone', icon: 'warning' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-headline-lg font-semibold text-text">Settings</h1>
          <p className="mt-1 text-body-md text-muted">Manage your account, preferences, and data</p>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-6">
        <nav className="lg:w-56 flex-shrink-0" aria-label="Settings sections">
          <ul className="space-y-1" role="tablist">
            {sections.map((section) => (
              <li key={section.id} role="presentation">
                <button
                  role="tab"
                  aria-selected={activeSection === section.id}
                  aria-controls={`${section.id}-panel`}
                  id={`${section.id}-tab`}
                  onClick={() => setActiveSection(section.id)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-control text-label-md font-medium
                    transition-colors duration-state-change
                    ${activeSection === section.id
                      ? 'bg-emerald-primary/10 text-emerald-primary'
                      : 'text-muted hover:text-text hover:bg-surface-variant'
                    }
                  `}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{section.icon}</span>
                  {section.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex-1 min-w-0" role="tabpanel" id={`${activeSection}-panel`} aria-labelledby={`${activeSection}-tab`}>
          {activeSection === 'account' && (
            <Card>
              <CardHeader>
                <CardTitle>Account</CardTitle>
                <CardDescription>Manage your email, password, and account settings</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAccountSubmit} className="space-y-5" noValidate>
                  <Input
                    label="Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    error={accountErrors.email}
                    fullWidth
                    leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">mail</span>}
                    disabled={accountSubmitting}
                  />

                  <div className="border-t border-border pt-5 mt-5">
                    <h3 className="text-title-sm font-semibold mb-4">Change Password</h3>
                    <p className="text-body-sm text-muted mb-4">Leave blank to keep your current password</p>

                    <Input
                      label="Current Password"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      error={accountErrors.currentPassword}
                      fullWidth
                      leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">lock</span>}
                      disabled={accountSubmitting}
                    />

                    <Input
                      label="New Password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      error={accountErrors.newPassword}
                      fullWidth
                      leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">lock</span>}
                      helperText={newPassword ? undefined : 'Must be at least 8 characters'}
                      disabled={accountSubmitting}
                    />

                    <Input
                      label="Confirm New Password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      error={accountErrors.confirmPassword}
                      fullWidth
                      leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">lock</span>}
                      disabled={accountSubmitting}
                    />
                  </div>

                  {accountErrors.submit && (
                    <div role="alert" className="rounded-card border border-danger bg-danger/10 p-4 text-sm text-danger">
                      {accountErrors.submit}
                    </div>
                  )}

                  {accountSuccess && (
                    <div role="status" className="rounded-card bg-mint p-4 text-sm font-semibold text-text">
                      {accountSuccess}
                    </div>
                  )}

                  <CardFooter>
                    <Button type="submit" fullWidth size="lg" isLoading={accountSubmitting} disabled={accountSubmitting}>
                      Save Changes
                    </Button>
                  </CardFooter>
                </form>
              </CardContent>
            </Card>
          )}

          {activeSection === 'notifications' && (
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Choose what emails and alerts you receive</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Checkbox
                  label="Email updates"
                  description="Receive emails about platform updates and new features"
                  checked={notifications.emailUpdates}
                  onChange={(e) => setNotifications((prev) => ({ ...prev, emailUpdates: e.target.checked }))}
                />
                <Checkbox
                  label="Weekly digest"
                  description="Get a summary of your progress and recommendations every week"
                  checked={notifications.weeklyDigest}
                  onChange={(e) => setNotifications((prev) => ({ ...prev, weeklyDigest: e.target.checked }))}
                />
                <Checkbox
                  label="Mentor alerts"
                  description="Be notified when AI Mentor has new insights for you"
                  checked={notifications.mentorAlerts}
                  onChange={(e) => setNotifications((prev) => ({ ...prev, mentorAlerts: e.target.checked }))}
                />
                <Checkbox
                  label="Roadmap reminders"
                  description="Get reminded about upcoming milestones and deadlines"
                  checked={notifications.roadmapReminders}
                  onChange={(e) => setNotifications((prev) => ({ ...prev, roadmapReminders: e.target.checked }))}
                />
                <Checkbox
                  label="Marketing emails"
                  description="Receive occasional emails about courses, events, and offers"
                  checked={notifications.marketingEmails}
                  onChange={(e) => setNotifications((prev) => ({ ...prev, marketingEmails: e.target.checked }))}
                />
              </CardContent>
              <CardFooter>
                <Button
                  variant="primary"
                  fullWidth={false}
                  onClick={handleNotificationsSave}
                  isLoading={notificationsSaving}
                  disabled={notificationsSaving}
                >
                  Save Preferences
                </Button>
              </CardFooter>
            </Card>
          )}

          {activeSection === 'appearance' && (
            <Card>
              <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>Customize how Digital ACE looks on your device</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <RadioGroup
                    label="Theme"
                    description="Choose your preferred color scheme"
                    options={themeOptions}
                    value={theme}
                    onChange={(value) => setTheme(value as ThemeMode)}
                    layout="cards"
                    fullWidth
                  />
                </div>

                <div className="border-t border-border pt-6">
                  <RadioGroup
                    label="Layout density"
                    description="Adjust the spacing and compactness of the interface"
                    options={densityOptions}
                    value={density}
                    onChange={(value) => setDensity(value as 'comfortable' | 'compact')}
                    layout="cards"
                    fullWidth
                  />
                </div>

                <div className="border-t border-border pt-6">
                  <Checkbox
                    label="Reduced motion"
                    description="Minimize animations and transitions for accessibility"
                    checked={reducedMotion}
                    onChange={(e) => setReducedMotion(e.target.checked)}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  variant="primary"
                  fullWidth={false}
                  onClick={handleAppearanceSave}
                  isLoading={appearanceSaving}
                  disabled={appearanceSaving}
                >
                  Save Appearance
                </Button>
              </CardFooter>
            </Card>
          )}

          {activeSection === 'data' && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Export Your Data</CardTitle>
                  <CardDescription>Download a copy of all your personal data in JSON format</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-body-md text-muted mb-4">
                    This includes your profile, roadmap progress, preferences, and activity history.
                    The export will be downloaded as a JSON file.
                  </p>
                  <Button
                    variant="outline"
                    leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>}
                    onClick={() => setShowExportModal(true)}
                  >
                    Export Data
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Delete Personal Data</CardTitle>
                  <CardDescription>Remove your personal data while keeping your account</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-body-md text-muted mb-4">
                    This will delete your profile information, progress data, and preferences.
                    Your account will remain active but will be reset to a new user state.
                    This action cannot be undone.
                  </p>
                  <Button
                    variant="outline"
                    leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete_sweep</span>}
                    onClick={() => setShowDeleteDataModal(true)}
                  >
                    Delete My Data
                  </Button>
                </CardContent>

              </Card>
            </>
          )}

          {activeSection === 'danger' && (
            <Card variant="highlight" className="border-danger">
              <CardHeader>
                <CardTitle className="text-danger">Danger Zone</CardTitle>
                <CardDescription>Irreversible actions that permanently delete your account</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 rounded-control border border-danger/30 bg-danger/5">
                    <h4 className="font-semibold text-text mb-1">Delete Account</h4>
                    <p className="text-body-sm text-muted">
                      Permanently delete your account and all associated data. This action cannot be undone.
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete_forever</span>}
                    onClick={() => setShowDeleteAccountModal(true)}
                    className="text-danger hover:bg-danger/10"
                  >
                    Delete My Account
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Export Modal */}
      <Modal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title="Export Your Data"
        description="This will download a JSON file containing all your personal data."
        size="sm"
      >
        <p className="text-body-md text-muted mb-6">Are you sure you want to export your data?</p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setShowExportModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleExportData} leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>}>
            Export Data
          </Button>
        </div>
      </Modal>

      {/* Delete Data Modal */}
      <ConfirmDialog
        isOpen={showDeleteDataModal}
        onClose={() => setShowDeleteDataModal(false)}
        onConfirm={handleDeleteData}
        title="Delete Personal Data"
        message="This will permanently delete your profile, progress, and preferences. Your account will remain but will be reset. This cannot be undone."
        confirmText="Delete My Data"
        variant="danger"
      />

      {/* Delete Account Modal */}
      <Modal
        isOpen={showDeleteAccountModal}
        onClose={() => { setShowDeleteAccountModal(false); setDeleteAccountConfirm(''); }}
        title="Delete Account"
        description="This action is irreversible and will permanently delete your account."
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-body-md text-muted">Type <code className="bg-surface px-1.5 py-0.5 rounded text-text font-mono">DELETE</code> to confirm you want to permanently delete your account.</p>
          <Input
            label="Confirmation"
            type="text"
            value={deleteAccountConfirm}
            onChange={(e) => setDeleteAccountConfirm(e.target.value)}
            placeholder="Type DELETE to confirm"
            fullWidth
            error={deleteAccountConfirm && deleteAccountConfirm !== 'DELETE' ? 'Must type DELETE exactly' : undefined}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => { setShowDeleteAccountModal(false); setDeleteAccountConfirm(''); }}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteAccount}
              isLoading={deletingAccount}
              disabled={deletingAccount || deleteAccountConfirm !== 'DELETE'}
            >
              Delete Account Permanently
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
