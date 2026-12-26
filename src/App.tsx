import { useEffect } from 'react';
import { useApp } from './store/AppStore';
import { navigate, useHashRoute } from './store/useHashRoute';
import { AppShell } from './components/AppShell';
import { IdentityGate } from './components/IdentityGate';
import { TripsPage } from './pages/TripsPage';
import { JoinPage } from './pages/JoinPage';
import { ItineraryPage } from './pages/ItineraryPage';
import { StaysFlightsPage } from './pages/StaysFlightsPage';
import { TransportPage } from './pages/TransportPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { LedgerPage } from './pages/LedgerPage';
import { PackingPage } from './pages/PackingPage';
import { SpotsPage } from './pages/SpotsPage';
import { SettingsPage } from './pages/SettingsPage';

function TripContent({ page }: { page: string }) {
  const { activeTrip } = useApp();
  const trip = activeTrip!;
  switch (page) {
    case 'stays':
      return <StaysFlightsPage trip={trip} />;
    case 'transport':
      return <TransportPage trip={trip} />;
    case 'spend':
      return <ExpensesPage trip={trip} />;
    case 'ledger':
      return <LedgerPage trip={trip} />;
    case 'packing':
      return <PackingPage trip={trip} />;
    case 'spots':
      return <SpotsPage trip={trip} />;
    case 'settings':
      return <SettingsPage trip={trip} />;
    default:
      return <ItineraryPage trip={trip} />;
  }
}

function TripView({ tripId, page }: { tripId: string; page: string }) {
  const { trips, activeTrip, activeTripId, setActiveTripId, currentMemberId } = useApp();
  const trip = activeTrip?.id === tripId ? activeTrip : trips.find((t) => t.id === tripId) ?? null;

  useEffect(() => {
    if (trip && activeTripId !== trip.id) setActiveTripId(trip.id);
  }, [trip, activeTripId, setActiveTripId]);

  if (!trip) {
    return (
      <div className="mx-auto max-w-md px-3 py-10 text-center">
        <p className="text-sm">找不到此行程。</p>
        <button type="button" className="tb-btn-primary mt-3" onClick={() => navigate('trips')}>
          回行程總覽
        </button>
      </div>
    );
  }

  const member = trip.members.find((m) => m.id === currentMemberId);

  return (
    <AppShell
      trip={trip}
      page={page}
      memberNickname={member?.nickname ?? '未選擇身分'}
      onSwitchTrip={() => {
        setActiveTripId(null);
        navigate('trips');
      }}
      onSettings={() => navigate(`t/${trip.id}/settings`)}
    >
      {!member ? (
        <div className="py-6 text-center text-sm text-tb-ink-soft">請先選擇或建立你的身分：</div>
      ) : (
        <TripContent page={page} />
      )}
      {!member ? <IdentityGate trip={trip} /> : null}
    </AppShell>
  );
}

export function App() {
  const route = useHashRoute();
  const { loading, error } = useApp();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-tb-ink-soft">
        載入中…🗻
      </div>
    );
  }

  return (
    <>
      {error ? (
        <div className="bg-tb-accent px-3 py-2 text-center text-xs font-bold text-white">
          同步錯誤：{error}（可先使用本地資料）
        </div>
      ) : null}
      {route.kind === 'trips' ? <TripsPage /> : null}
      {route.kind === 'join' ? <JoinPage code={route.code ?? ''} /> : null}
      {route.kind === 'trip' ? <TripView tripId={route.tripId ?? ''} page={route.page ?? 'day'} /> : null}
    </>
  );
}