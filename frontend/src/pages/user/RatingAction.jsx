import { useState } from 'react';
import { storeService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import StarRating from '../../components/StarRating';

// lets the user pick stars and submit / modify their rating for one store
function RatingAction({ store, onRated, onError }) {
  const [selected, setSelected] = useState(store.myRating || 0);
  const [saving, setSaving] = useState(false);

  const hasRated = store.myRating !== null;
  const isUnchanged = selected === store.myRating;

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const res = await storeService.submitRating(store.id, selected);
      onRated(res.data.message);
    } catch (error) {
      onError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rating-action">
      <StarRating value={selected} onChange={setSelected} />
      <button
        className="btn btn-small btn-primary"
        onClick={handleSubmit}
        disabled={saving || selected === 0 || isUnchanged}
      >
        {saving ? 'Saving...' : hasRated ? 'Update' : 'Submit'}
      </button>
    </div>
  );
}

export default RatingAction;
