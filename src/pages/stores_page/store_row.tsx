import type Me from '@shared/me';
import { useNavigate } from 'react-router';
import api from '../../config/api';
import Avatar from '../../ui/avatar';
import Badge from '../../ui/badge';
import ListRow from '../../ui/list_row';
import getAxiosMessage from '../../utils/get_axios_message';
import initialsOf from '../../utils/initials_of';
import toast from '../../utils/toast';
import useAuthStore from '../../store/auth_store';
import useWorkplace from '../../hooks/useWorkplace';

interface StoreRowProps {
  store: Me['restaurants'][number];
}

/** One of your stores: open it, or see why you can't. */
export default function StoreRow({ store }: StoreRowProps) {
  const navigate = useNavigate();
  const current = useWorkplace()?.restaurant._id === store._id;

  const openStore = () => {
    api
      .post('/me/workplace', { restaurantId: store._id })
      .then((res) => {
        useAuthStore.getState().setMe(res.data);
        navigate('/', { replace: true });
      })
      .catch((err) => toast.error(getAxiosMessage(err)));
  };

  return (
    <ListRow
      leading={<Avatar src={store.logo} initials={initialsOf(store.name)} alt="" />}
      title={<bdi dir="auto">{store.name}</bdi>}
      subtitle={store.isOwner ? 'Owner' : undefined}
      end={store.status ? <Badge variant="warning">Closed</Badge> : current ? <Badge variant="success" pill>Current</Badge> : undefined}
      onClick={store.status ? undefined : current ? () => navigate('/', { replace: true }) : openStore}
    />
  );
}
