import { useState } from 'react';
import useMediaQuery from '../lib/useMediaQuery';
import useMessageForm from '../lib/useMessageForm';
import MessageLine from './MessageLine';
import MessageSheet from './MessageSheet';

// Same query as the two-column layout in style.css
const TWO_COLUMNS = '(min-width: 900px), (min-width: 560px) and (orientation: landscape)';

// The anonymous message form: on the page itself when there is room, in a sheet on a phone
function ContactForm() {
  const form = useMessageForm();
  const hasRoom = useMediaQuery(TWO_COLUMNS);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  // An open sheet stays until it is closed. On a tablet, the on-screen keyboard can leave
  // a page that is wider than it is tall, and swapping the form would close that keyboard.
  return hasRoom && !isSheetOpen ? (
    <MessageLine form={form} />
  ) : (
    <MessageSheet form={form} onToggle={setIsSheetOpen} />
  );
}

export default ContactForm;
