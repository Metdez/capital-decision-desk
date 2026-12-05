"""Run: python3 extract/test_validate.py"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extract import fca_condition, resolve, validate

pages = ['Roof\n1998.0\n4\nOriginal 1998 built-up membrane at end of life; active leaks\nover the third-floor classrooms',
         '\x7f A parent said “the boiler must be broken again” today.']

# line wraps and the bullet glyph are whitespace-normalized
assert validate({'page': 1, 'quote': 'Roof 1998.0 4 Original 1998 built-up membrane'}, pages) is None
assert validate({'page': 1, 'quote': 'active leaks over the third-floor classrooms'}, pages) is None
assert validate({'page': 2, 'quote': 'A parent said "the boiler must be broken again"'}, pages) is None
# invented or misplaced quotes fail
assert validate({'page': 1, 'quote': 'Roof 2016 rating 2 no deficiency'}, pages)
assert validate({'page': 2, 'quote': 'Roof 1998.0 4 Original 1998'}, pages)  # right text, wrong page
assert validate({'page': 3, 'quote': 'Roof 1998.0 4 Original'}, pages)
assert validate({'page': 1, 'quote': ''}, pages)
# a value the model claims must be printed in its own quote
assert validate({'page': 1, 'quote': 'Roof 1998.0 4 Original'}, pages, [2016])
assert validate({'page': 1, 'quote': 'Roof 1998.0 4 Original'}, pages, [1998]) is None

assert fca_condition('A', '4') == 4 and fca_condition('B', 'Failed') == 5 and fca_condition('C', '53%') is None

b = [('BPS-123', 'Quincy, Josiah Elementary', '885 Washington St Boston, MA 02111'),
     ('BPS-126', 'Quincy, Josiah Upper (Modulars)', '900 Washington St Boston, MA 02111'),
     ('BPS-058', 'Community Academy', '25 Glen Road, Jamaica Plain'),
     ('BPS-008A', 'Community Academy of Science & Health', '11 Charles St Dorchester, MA 02122')]
assert resolve(b, 'Quincy, Josiah Elementary', '885 Washington St Boston, MA 02111') == 'BPS-123'
assert resolve(b, 'Quincy', None) is None  # ambiguous fragment stays NULL
assert resolve(b, 'Community Academy', None) == 'BPS-058'  # exact name beats the longer one
print('ok')
