import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useTerms } from '../../hooks/useTerms.js';
import { formatFriendlyDate } from '../../utils/date.js';
import { isAvailable, isLate } from '../../utils/equipment.js';
import Modal from '../common/Modal.jsx';
import EmptyState from '../common/EmptyState.jsx';
import EquipmentCard from '../equipment/EquipmentCard.jsx';
import EquipmentForm from '../../forms/EquipmentForm.jsx';
import CheckOutForm from '../../forms/CheckOutForm.jsx';

/**
 * What a school club owns. Any member can check something out and return it;
 * advisors and officers keep the list and can check anything back in.
 */
export default function TeamEquipmentTab({ team, canManage }) {
  const { state, dispatch, currentUser, usersById, pushToast } = useApp();
  const terms = useTerms();
  // The open dialog: { mode: 'add' | 'edit' | 'check-out', item? }, or null.
  const [dialog, setDialog] = useState(null);
  const closeDialog = () => setDialog(null);

  const items = state.equipment
    .filter((item) => item.teamId === team.id)
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  const freeCount = items.filter(isAvailable).length;
  const lateCount = items.filter((item) => isLate(item)).length;

  const saveItem = (values) => {
    if (dialog.item) {
      dispatch({ type: 'UPDATE_EQUIPMENT', itemId: dialog.item.id, patch: values });
      pushToast('Equipment updated.');
    } else {
      dispatch({ type: 'ADD_EQUIPMENT', teamId: team.id, ...values });
      pushToast(`${values.name} added.`);
    }
    closeDialog();
  };

  const checkOut = (values) => {
    dispatch({ type: 'CHECK_OUT_EQUIPMENT', itemId: dialog.item.id, userId: currentUser.id, ...values });
    pushToast(`You have ${dialog.item.name} until ${formatFriendlyDate(values.dueOn)}.`);
    closeDialog();
  };

  const returnItem = (item) => {
    dispatch({ type: 'RETURN_EQUIPMENT', itemId: item.id, by: currentUser.id });
    pushToast(`${item.name} is back and ready to use.`);
  };

  const deleteItem = (item) => {
    if (!window.confirm(`Remove “${item.name}” from the list?`)) return;
    dispatch({ type: 'DELETE_EQUIPMENT', itemId: item.id });
    pushToast('Equipment removed.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 style={{ fontSize: '1.1em', margin: 0 }}>Equipment</h2>
          {items.length > 0 && (
            <p className="meta-line">
              {freeCount} of {items.length} available{lateCount > 0 && ` · ${lateCount} late`}
            </p>
          )}
        </div>
        {canManage && (
          <button type="button" className="primary small" onClick={() => setDialog({ mode: 'add' })}>
            <Plus size={15} aria-hidden="true" /> Add equipment
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No equipment yet"
          description={canManage
            ? `List what the ${terms.group} owns, and members can check it out here.`
            : `When your ${terms.leader} lists what the ${terms.group} owns, you can check it out here. To ask for something new, use the Requests tab.`}
        />
      ) : (
        <ul className="grid cols-3 equipment-list">
          {items.map((item) => (
            <EquipmentCard
              key={item.id}
              item={item}
              usersById={usersById}
              currentUserId={currentUser.id}
              canManage={canManage}
              onCheckOut={() => setDialog({ mode: 'check-out', item })}
              onReturn={() => returnItem(item)}
              onEdit={() => setDialog({ mode: 'edit', item })}
              onDelete={() => deleteItem(item)}
            />
          ))}
        </ul>
      )}

      {dialog?.mode === 'check-out' && (
        <Modal title={`Check out ${dialog.item.name}`} onClose={closeDialog}>
          <CheckOutForm item={dialog.item} onSubmit={checkOut} onCancel={closeDialog} />
        </Modal>
      )}
      {(dialog?.mode === 'add' || dialog?.mode === 'edit') && (
        <Modal title={dialog.item ? `Edit ${dialog.item.name}` : 'Add equipment'} onClose={closeDialog}>
          <EquipmentForm initialValues={dialog.item} onSubmit={saveItem} onCancel={closeDialog} />
        </Modal>
      )}
    </div>
  );
}
